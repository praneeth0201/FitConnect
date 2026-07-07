package com.fitconnect.controller;

import com.fitconnect.dto.notification.NotificationResponse;
import com.fitconnect.dto.notification.UnreadCountResponse;
import com.fitconnect.entities.User;
import com.fitconnect.notification.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * REST controller exposing notification endpoints for the authenticated user.
 *
 * <p>All routes require a valid JWT — enforced by the global
 * {@code SecurityFilterChain} which requires authentication for any request
 * not explicitly permitted.
 */
@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;

    /**
     * Returns all unread notifications for the logged-in user, newest-first.
     *
     * <p>{@code GET /api/notifications}
     *
     * @param user the authenticated user injected by Spring Security
     * @return 200 OK with a list of {@link NotificationResponse}
     */
    @GetMapping
    public ResponseEntity<List<NotificationResponse>> getUnreadNotifications(
            @AuthenticationPrincipal User user) {

        List<NotificationResponse> notifications =
                notificationService.getUnreadNotifications(user.getId());
        return ResponseEntity.ok(notifications);
    }

    /**
     * Marks all unread notifications for the logged-in user as read.
     *
     * <p>{@code PUT /api/notifications/read}
     *
     * @param user the authenticated user injected by Spring Security
     * @return 204 No Content
     */
    @PutMapping("/read")
    public ResponseEntity<Void> markAllAsRead(
            @AuthenticationPrincipal User user) {

        notificationService.markAllAsRead(user.getId());
        return ResponseEntity.noContent().build();
    }

    /**
     * Returns the count of unread notifications for the logged-in user.
     *
     * <p>{@code GET /api/notifications/count}
     *
     * @param user the authenticated user injected by Spring Security
     * @return 200 OK with an {@link UnreadCountResponse}
     */
    @GetMapping("/count")
    public ResponseEntity<UnreadCountResponse> getUnreadCount(
            @AuthenticationPrincipal User user) {

        long count = notificationService.getUnreadCount(user.getId());
        return ResponseEntity.ok(new UnreadCountResponse(count));
    }
}
