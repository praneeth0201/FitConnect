package com.fitconnect.dto.notification;

import lombok.AllArgsConstructor;
import lombok.Data;

/**
 * Lightweight DTO returned by {@code GET /api/notifications/count}.
 * Carries only the count of unread notifications for the authenticated user.
 */
@Data
@AllArgsConstructor
public class UnreadCountResponse {

    /** Number of unread notifications for the requesting user. */
    private long count;
}
