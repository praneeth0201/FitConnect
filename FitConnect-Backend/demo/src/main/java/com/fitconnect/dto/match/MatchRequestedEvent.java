package com.fitconnect.dto.match;

import com.fasterxml.jackson.databind.annotation.JsonDeserialize;

import java.time.LocalDateTime;

/**
 * Kafka event payload published to "match.requested" when a user sends a match request.
 */
@JsonDeserialize
public record MatchRequestedEvent(
        String matchId,
        String requesterId,
        String requesterName,
        String receiverId,
        String receiverName,
        double score,
        LocalDateTime timestamp
) {}
