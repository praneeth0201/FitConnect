package com.fitconnect.controller;

import com.fitconnect.dao.UserRepository;
import com.fitconnect.dto.UserResponse;
import com.fitconnect.dto.user.UpdateUserRequest;
import com.fitconnect.entities.User;
import com.fitconnect.exception.AppException;
import com.fitconnect.user.OnlineStatusService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
@Slf4j
public class UserController {

    private final UserRepository userRepository;
    private final OnlineStatusService onlineStatusService;

    // ─── GET /api/users/me ────────────────────────────────────────────────────
    /** Returns the currently authenticated user's info. */
    @GetMapping("/me")
    public ResponseEntity<UserResponse> getMe(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(UserResponse.fromUser(user));
    }

    // ─── PUT /api/users/me ────────────────────────────────────────────────────
    /** Updates the authenticated user's name and/or avatarUrl. */
    @PutMapping("/me")
    public ResponseEntity<UserResponse> updateMe(
            @AuthenticationPrincipal User user,
            @RequestBody @Valid UpdateUserRequest request) {

        User dbUser = userRepository.findById(user.getId())
                .orElseThrow(() -> new AppException(HttpStatus.NOT_FOUND, "User not found"));

        if (request.getName() != null && !request.getName().isBlank()) {
            dbUser.setName(request.getName().trim());
        }
        if (request.getAvatarUrl() != null && !request.getAvatarUrl().isBlank()) {
            dbUser.setAvatarUrl(request.getAvatarUrl().trim());
        }

        User saved = userRepository.save(dbUser);
        log.info("User {} updated their profile", saved.getEmail());
        return ResponseEntity.ok(UserResponse.fromUser(saved));
    }

    // ─── POST /api/users/heartbeat ────────────────────────────────────────────
    /**
     * Called by the frontend periodically to mark the user as online.
     * Delegates to {@link OnlineStatusService#setOnline(String)} which stores
     * "online:{userId}" = "1" in Redis with a 30-second TTL.
     * Silent fail if Redis is down.
     */
    @PostMapping("/heartbeat")
    public ResponseEntity<Void> heartbeat(@AuthenticationPrincipal User user) {
        onlineStatusService.setOnline(user.getId());
        log.debug("Heartbeat received for user {}", user.getId());
        return ResponseEntity.ok().build();
    }

    // ─── GET /api/users/{userId}/online ──────────────────────────────────────
    /**
     * Returns {@code true} if the given user is currently online (has sent a
     * heartbeat within the last 30 seconds), {@code false} otherwise.
     * Always returns 200 — never 404 — because absence of the key == offline.
     */
    @GetMapping("/{userId}/online")
    public ResponseEntity<Boolean> isOnline(@PathVariable String userId) {
        boolean online = onlineStatusService.isOnline(userId);
        return ResponseEntity.ok(online);
    }

    // ─── POST /api/users/online-status ───────────────────────────────────────
    /**
     * Batch endpoint used by the match feed to check online status for a list
     * of user IDs in a single call instead of N individual requests.
     *
     * @param userIds list of user ID strings
     * @return map of {userId → true/false}
     */
    @PostMapping("/online-status")
    public ResponseEntity<Map<String, Boolean>> getOnlineStatusMap(
            @RequestBody List<String> userIds) {
        Map<String, Boolean> statusMap = onlineStatusService.getOnlineStatusMap(userIds);
        return ResponseEntity.ok(statusMap);
    }
}
