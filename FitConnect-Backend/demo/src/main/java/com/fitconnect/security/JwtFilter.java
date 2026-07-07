package com.fitconnect.security;

import com.fitconnect.entities.User;
import com.fitconnect.dao.UserRepository;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Optional;

@Component
@RequiredArgsConstructor
@Slf4j
public class JwtFilter extends OncePerRequestFilter {

    private static final String AUTHORIZATION_HEADER = "Authorization";
    private static final String BEARER_PREFIX        = "Bearer ";
    private static final String BLACKLIST_PREFIX     = "blacklist:";

    private final JwtUtil             jwtUtil;
    private final UserRepository      userRepository;
    private final StringRedisTemplate stringRedisTemplate;

    @Override
    protected void doFilterInternal(HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain)
            throws ServletException, IOException {

        try {
            String token = extractToken(request);

            if (token != null && SecurityContextHolder.getContext().getAuthentication() == null) {

                // ── Step 1: Blacklist check BEFORE signature validation ──────────────
                // This is intentionally first for performance — no need to verify the
                // signature of a token we know has been invalidated.
                // Fail open: if Redis is down we skip the check and proceed normally.
                try {
                    Boolean isBlacklisted = stringRedisTemplate.hasKey(BLACKLIST_PREFIX + token);
                    if (Boolean.TRUE.equals(isBlacklisted)) {
                        log.debug("JwtFilter: rejected blacklisted token");
                        response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                        response.getWriter().write("{\"error\":\"Token has been invalidated. Please log in again.\"}");
                        response.setContentType("application/json");
                        return;
                    }
                } catch (Exception redisEx) {
                    // Redis is down — fail open, proceed with normal JWT validation
                    log.warn("JwtFilter: Redis blacklist check failed, proceeding without it — {}", redisEx.getMessage());
                }

                // ── Step 2: Validate JWT signature and expiry ───────────────────────
                jwtUtil.isValid(token);

                // ── Step 3: Reject refresh tokens used as access tokens ─────────────
                if (!jwtUtil.isAccessToken(token)) {
                    log.debug("JwtFilter: refresh token presented as access token — rejected");
                    filterChain.doFilter(request, response);
                    return;
                }

                // ── Step 4: Load user and set authentication context ────────────────
                String email = jwtUtil.extractEmail(token);
                Optional<User> userOpt = userRepository.findByEmail(email);

                if (userOpt.isPresent()) {
                    User user = userOpt.get();
                    UsernamePasswordAuthenticationToken authToken = new UsernamePasswordAuthenticationToken(
                            user,
                            null,
                            user.getAuthorities());
                    authToken.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                    SecurityContextHolder.getContext().setAuthentication(authToken);
                }
            }
        } catch (Exception ex) {
            // Absorb all errors gracefully — never break the filter chain.
            // Spring Security will return 401 for protected endpoints without authentication.
            log.debug("JwtFilter: request will proceed unauthenticated — {}", ex.getMessage());
        }

        filterChain.doFilter(request, response);
    }

    private String extractToken(HttpServletRequest request) {
        String header = request.getHeader(AUTHORIZATION_HEADER);
        if (StringUtils.hasText(header) && header.startsWith(BEARER_PREFIX)) {
            return header.substring(BEARER_PREFIX.length());
        }
        return null;
    }
}
