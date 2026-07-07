package com.fitconnect.notification;

import com.fasterxml.jackson.databind.annotation.JsonDeserialize;

import java.time.LocalDateTime;

/**
 * Kafka event payload published to "notification.created" whenever a new
 * Notification is persisted. Annotated with {@code @JsonDeserialize} so
 * Jackson can reconstruct the record on the consumer side without needing
 * a no-args constructor.
 */
@JsonDeserialize
public record NotificationEvent(
        String notificationId,
        String targetUserId,
        NotificationType type,
        String payload,
        LocalDateTime timestamp
) {}
