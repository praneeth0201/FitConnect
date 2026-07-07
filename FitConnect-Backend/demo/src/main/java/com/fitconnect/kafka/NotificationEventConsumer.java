package com.fitconnect.kafka;

import com.fitconnect.notification.NotificationEvent;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.stereotype.Component;

/**
 * Kafka consumer for the {@code notification.created} topic.
 *
 * <p>Currently acts as a stub — it logs receipt of each event and notes that
 * the real WebSocket push will be wired on Day 12. The separation ensures the
 * topic pipeline is fully operational and verifiable today, with WebSocket
 * delivery added later without changing the upstream producer code.
 *
 * <p><strong>Resilience rule:</strong> The entire listener body is wrapped in
 * try/catch so an unexpected error never stalls the consumer group.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class NotificationEventConsumer {

    @KafkaListener(
            topics = "notification.created",
            groupId = "fitconnect-group",
            containerFactory = "kafkaListenerContainerFactory"
    )
    public void consumeNotificationCreated(@Payload NotificationEvent event) {
        try {
            log.info("Received notification.created event for user: {}", event.targetUserId());
            log.info("Would push to WebSocket for user: {} — wiring on Day 12", event.targetUserId());

        } catch (Exception e) {
            log.error("Error processing notification.created event for user {}: {}",
                    event.targetUserId(), e.getMessage(), e);
            // Never rethrow — prevents consumer stall.
        }
    }
}
