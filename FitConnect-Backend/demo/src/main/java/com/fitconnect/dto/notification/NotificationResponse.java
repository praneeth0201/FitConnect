package com.fitconnect.dto.notification;

import com.fitconnect.notification.Notification;
import com.fitconnect.notification.NotificationType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * DTO returned by the notifications API. Exposes only the fields the
 * frontend needs, keeping the entity representation internal.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class NotificationResponse {

    private String id;
    private NotificationType type;

    /** Raw JSON string, e.g. {@code {"fromUserName":"John","matchId":"abc"}}. */
    private String payload;

    private boolean isRead;
    private LocalDateTime createdAt;

    /**
     * Factory method that converts a {@link Notification} entity to this DTO.
     * Handles a {@code null} payload gracefully by returning an empty JSON object.
     *
     * @param n the persisted Notification entity
     * @return a populated NotificationResponse
     */
    public static NotificationResponse fromEntity(Notification n) {
        return NotificationResponse.builder()
                .id(n.getId())
                .type(n.getType())
                .payload(n.getPayload() != null ? n.getPayload() : "{}")
                .isRead(n.isRead())
                .createdAt(n.getCreatedAt())
                .build();
    }
}
