package com.fitconnect.notification;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import com.fitconnect.config.KafkaConsumerConfig;
import com.fitconnect.dto.notification.NotificationResponse;
import com.fitconnect.dto.notification.UnreadCountResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * Core service for creating, querying, and marking notifications.
 *
 * <p>All public methods run within a transaction (class-level {@code @Transactional}).
 * Kafka publishes are best-effort — a Kafka outage never rolls back the DB record.
 */
@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final KafkaTemplate<String, Object> kafkaTemplate;

    /**
     * Shared {@link ObjectMapper} with {@link JavaTimeModule} registered so that
     * {@link LocalDateTime} fields inside Kafka payloads survive serialisation.
     * Initialised once; ObjectMapper is thread-safe after construction.
     */
    private final ObjectMapper objectMapper = new ObjectMapper()
            .registerModule(new JavaTimeModule());

    // ── a) Create and publish a notification ─────────────────────────────────

    /**
     * Persists a new {@link Notification} and publishes a {@link NotificationEvent}
     * to the {@code notification.created} Kafka topic.
     *
     * @param userId     the recipient user's ID
     * @param type       the notification type
     * @param payloadMap key-value pairs to embed as JSON in the payload column
     * @return the persisted notification as a response DTO
     */
    public NotificationResponse createNotification(String userId,
                                                    NotificationType type,
                                                    Map<String, String> payloadMap) {
        // Convert the payload map to a JSON string. Fall back to "{}" on error.
        String payloadJson;
        try {
            payloadJson = objectMapper.writeValueAsString(payloadMap);
        } catch (Exception e) {
            log.error("Failed to serialise notification payload for user {}: {}", userId, e.getMessage());
            payloadJson = "{}";
        }

        // Persist the notification entity
        Notification notification = Notification.builder()
                .userId(userId)
                .type(type)
                .payload(payloadJson)
                .isRead(false)
                .build();

        Notification saved = notificationRepository.save(notification);
        log.debug("Persisted notification [id={}, type={}, userId={}]", saved.getId(), type, userId);

        // Publish to Kafka — failure is logged but must never prevent the DB save returning
        try {
            NotificationEvent event = new NotificationEvent(
                    saved.getId(),
                    userId,
                    type,
                    payloadJson,
                    LocalDateTime.now()
            );
            kafkaTemplate.send(KafkaConsumerConfig.NOTIFICATION_CREATED_TOPIC, userId, event);
            log.debug("Published NotificationEvent to '{}' for user {}", KafkaConsumerConfig.NOTIFICATION_CREATED_TOPIC, userId);
        } catch (Exception e) {
            log.error("Kafka publish failed for notification {} (user {}): {}",
                    saved.getId(), userId, e.getMessage());
        }

        return NotificationResponse.fromEntity(saved);
    }

    // ── b) Get unread notifications ───────────────────────────────────────────

    /**
     * Returns all unread notifications for {@code userId}, ordered newest-first.
     *
     * @param userId the recipient user's ID
     * @return list of unread notification DTOs
     */
    @Transactional(readOnly = true)
    public List<NotificationResponse> getUnreadNotifications(String userId) {
        return notificationRepository
                .findByUserIdAndIsReadFalseOrderByCreatedAtDesc(userId)
                .stream()
                .map(NotificationResponse::fromEntity)
                .collect(Collectors.toList());
    }

    // ── c) Mark all as read ───────────────────────────────────────────────────

    /**
     * Bulk-marks every unread notification for {@code userId} as read.
     * The {@code @Modifying} query is executed within the class-level transaction.
     *
     * @param userId the recipient user's ID
     */
    public void markAllAsRead(String userId) {
        notificationRepository.markAllAsReadByUserId(userId);
        log.debug("Marked all notifications as read for user {}", userId);
    }

    // ── d) Get unread count ───────────────────────────────────────────────────

    /**
     * Returns the number of unread notifications for {@code userId}.
     *
     * @param userId the recipient user's ID
     * @return unread count
     */
    @Transactional(readOnly = true)
    public long getUnreadCount(String userId) {
        return notificationRepository.countByUserIdAndIsReadFalse(userId);
    }
}
