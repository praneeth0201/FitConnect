package com.fitconnect.services;

import com.fitconnect.dto.AuthResponse;
import com.fitconnect.dto.LoginRequest;
import com.fitconnect.dto.RefreshRequest;
import com.fitconnect.dto.RegisterRequest;
import com.fitconnect.exception.AppException;
import com.fitconnect.entities.AuthProvider;
import com.fitconnect.entities.Role;
import com.fitconnect.entities.User;
import com.fitconnect.dao.UserRepository;
import com.fitconnect.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Date;
import java.util.concurrent.TimeUnit;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final StringRedisTemplate stringRedisTemplate;

    // ─── Register ─────────────────────────────────────────────────────────────

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail().toLowerCase().trim())) {
            throw new AppException(HttpStatus.CONFLICT, "An account with this email already exists");
        }

        User user = User.builder()
                .email(request.getEmail().toLowerCase().trim())
                .name(request.getName().trim())
                .password(passwordEncoder.encode(request.getPassword()))
                .provider(AuthProvider.LOCAL)
                .role(Role.USER)
                .isActive(true)
                .build();

        userRepository.save(user);
        log.info("New user registered: {}", user.getEmail());
        return buildAuthResponse(user);
    }

    // ─── Login ────────────────────────────────────────────────────────────────

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        // Same generic message for wrong email AND wrong password — prevents user enumeration
        User user = userRepository
                .findByEmail(request.getEmail().toLowerCase().trim())
                .orElseThrow(() -> new AppException(HttpStatus.UNAUTHORIZED, "Invalid credentials"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new AppException(HttpStatus.UNAUTHORIZED, "Invalid credentials");
        }

        if (!Boolean.TRUE.equals(user.getIsActive())) {
            throw new AppException(HttpStatus.FORBIDDEN, "Account is disabled. Please contact support.");
        }

        log.info("User logged in: {}", user.getEmail());
        return buildAuthResponse(user);
    }

    // ─── Refresh Token ────────────────────────────────────────────────────────

    @Transactional(readOnly = true)
    public AuthResponse refreshToken(RefreshRequest request) {
        String refreshToken = request.getRefreshToken();

        jwtUtil.isValid(refreshToken);

        if (jwtUtil.isAccessToken(refreshToken)) {
            throw new AppException(HttpStatus.BAD_REQUEST, "Provided token is not a refresh token");
        }

        String email = jwtUtil.extractEmail(refreshToken);
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new AppException(HttpStatus.UNAUTHORIZED, "User not found"));

        if (!Boolean.TRUE.equals(user.getIsActive())) {
            throw new AppException(HttpStatus.FORBIDDEN, "Account is disabled");
        }

        // Issue a new access token but keep the same refresh token
        String newAccessToken = jwtUtil.generateAccessToken(user);
        return AuthResponse.builder()
                .accessToken(newAccessToken)
                .refreshToken(refreshToken)
                .userId(user.getId())
                .email(user.getEmail())
                .name(user.getName())
                .avatarUrl(user.getAvatarUrl())
                .build();
    }

    // ─── Logout ───────────────────────────────────────────────────────────────

    /**
     * Blacklists the given access token in Redis with a TTL equal to the token's
     * REMAINING lifetime (not a fixed 24 h).  This ensures the blacklist entry
     * expires at the exact same moment the token would naturally expire, keeping
     * Redis clean.
     *
     * <p>Key pattern: {@code blacklist:{token}}
     *
     * <p>Fail open: if Redis is down a warning is logged and logout still succeeds
     * from the client's perspective (the client discards its token).
     */
    public void logout(String accessToken) {
        try {
            Date expiration = jwtUtil.extractExpiration(accessToken);
            long remainingMs = expiration.getTime() - Instant.now().toEpochMilli();

            if (remainingMs <= 0) {
                // Token is already expired — no point blacklisting
                log.debug("Logout: token already expired, skipping blacklist");
                return;
            }

            stringRedisTemplate.opsForValue()
                    .set("blacklist:" + accessToken, "1", remainingMs, TimeUnit.MILLISECONDS);

            log.debug("Logout: token blacklisted with remaining TTL {}ms", remainingMs);

        } catch (Exception ex) {
            // Redis is down — log a warning but do NOT fail logout.
            // The client will discard the token; worst case it remains usable until natural expiry.
            log.warn("Logout: could not write to Redis blacklist — {}", ex.getMessage());
        }
    }

    // ─── Private Helpers ──────────────────────────────────────────────────────

    private AuthResponse buildAuthResponse(User user) {
        String accessToken = jwtUtil.generateAccessToken(user);
        String refreshToken = jwtUtil.generateRefreshToken(user);
        return AuthResponse.builder()
                .accessToken(accessToken)
                .refreshToken(refreshToken)
                .userId(user.getId())
                .email(user.getEmail())
                .name(user.getName())
                .avatarUrl(user.getAvatarUrl())
                .build();
    }
}
