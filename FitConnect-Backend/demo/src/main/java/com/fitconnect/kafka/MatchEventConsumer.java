package com.fitconnect.kafka;

import com.fitconnect.dto.match.MatchEvent;
import com.fitconnect.notification.NotificationService;
import com.fitconnect.notification.NotificationType;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.stereotype.Component;

import java.util.Map;

/**
 * Kafka consumer for the {@code match.created} topic.
 *
 * <p>Listens for {@link MatchEvent} records published by {@code MatchService}
 * when two users mutually accept a match. Creates a {@code MATCH_ACCEPTED}
 * notification for both participants.
 *
 * <p><strong>Resilience rule:</strong> The entire listener method body is
 * wrapped in try/catch. An uncaught exception from a {@code @KafkaListener}
 * method halts offset commits and can stall the consumer, so errors are
 * always swallowed here after logging.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class MatchEventConsumer {

    private final NotificationService notificationService;

    @KafkaListener(
            topics = "match.created",
            groupId = "fitconnect-group",
            containerFactory = "kafkaListenerContainerFactory"
    )
    public void consumeMatchCreated(@Payload MatchEvent event) {
        try {
            log.info("Received match.created event for match: {}", event.matchId());

            // Notify userA (the initiator) that their match was accepted by userB
            Map<String, String> payloadForA = Map.of(
                    "fromUserName", event.userBName(),
                    "matchId", event.matchId()
            );
            notificationService.createNotification(
                    event.userAId(),
                    NotificationType.MATCH_ACCEPTED,
                    payloadForA
            );

            // Notify userB (the acceptor) that they are now connected with userA
            Map<String, String> payloadForB = Map.of(
                    "fromUserName", event.userAName(),
                    "matchId", event.matchId()
            );
            notificationService.createNotification(
                    event.userBId(),
                    NotificationType.MATCH_ACCEPTED,
                    payloadForB
            );

            log.info("Created MATCH_ACCEPTED notifications for users {} and {}",
                    event.userAId(), event.userBId());

        } catch (Exception e) {
            log.error("Error processing match.created event for match {}: {}",
                    event.matchId(), e.getMessage(), e);
            // Never rethrow — letting the exception propagate would stop offset
            // commits and prevent processing of subsequent messages.
        }
    }

    @KafkaListener(
            topics = "match.requested",
            groupId = "fitconnect-group",
            containerFactory = "kafkaListenerContainerFactory"
    )
    public void consumeMatchRequested(@Payload com.fitconnect.dto.match.MatchRequestedEvent event) {
        try {
            log.info("Received match.requested event for match: {}", event.matchId());

            // Notify receiver that they have a new match request
            Map<String, String> payloadForReceiver = Map.of(
                    "fromUserName", event.requesterName(),
                    "matchId", event.matchId()
            );
            notificationService.createNotification(
                    event.receiverId(),
                    NotificationType.MATCH_REQUEST,
                    payloadForReceiver
            );

            log.info("Created MATCH_REQUEST notification for user {}", event.receiverId());

        } catch (Exception e) {
            log.error("Error processing match.requested event for match {}: {}",
                    event.matchId(), e.getMessage(), e);
        }
    }
}
