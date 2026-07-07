package com.fitconnect.dto.match;

import com.fasterxml.jackson.databind.annotation.JsonDeserialize;

import java.time.LocalDateTime;

/**
 * Kafka event payload published to "match.created" when two users are matched.
 * Annotated with @JsonDeserialize so Jackson can reconstruct the record
 * on the consumer side without a no-args constructor.
 */
@JsonDeserialize
public record MatchEvent(
        String matchId,
        String userAId,
        String userAName,
        String userBId,
        String userBName,
        double score,
        LocalDateTime timestamp
) {}
