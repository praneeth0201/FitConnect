package com.fitconnect.services;

import com.fitconnect.entities.Match;
import com.fitconnect.entities.MatchStatus;
import com.fitconnect.dto.match.MatchEvent;
import com.fitconnect.dao.MatchRepository;
import com.fitconnect.utils.MatchScoreCalculator;
import com.fitconnect.dao.FitnessProfileRepository;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import com.fitconnect.config.KafkaProducerConfig;
import com.fitconnect.dao.UserRepository;
import com.fitconnect.dto.match.MatchResponse;
import com.fitconnect.entities.User;
import com.fitconnect.exception.AppException;
import com.fitconnect.entities.FitnessProfile;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.http.HttpStatus;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Collections;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.concurrent.TimeUnit;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class MatchService {

    private static final String CACHE_KEY_PREFIX = "matches:";
    private static final long   CACHE_TTL_HOURS  = 1L;
    private static final double MIN_SCORE        = 0.4;
    private static final int    TOP_N            = 10;

    private final MatchRepository               matchRepository;
    private final FitnessProfileRepository      fitnessProfileRepository;
    private final UserRepository                userRepository;
    private final MatchScoreCalculator          scoreCalculator;
    private final StringRedisTemplate           redisTemplate;
    private final KafkaTemplate<String, Object> kafkaTemplate;

    // Lazily-initialized ObjectMapper (thread-safe after construction)
    private final ObjectMapper objectMapper = new ObjectMapper()
            .registerModule(new JavaTimeModule());

    // ── a) Get top matches ───────────────────────────────────────────────────

    @Transactional(readOnly = true)
    public List<MatchResponse> getTopMatches(String currentUserId) {

        // 1. Try Redis cache
        String cacheKey = CACHE_KEY_PREFIX + currentUserId;
        try {
            String cached = redisTemplate.opsForValue().get(cacheKey);
            if (cached != null) {
                return objectMapper.readValue(cached,
                        new TypeReference<List<MatchResponse>>() {});
            }
        } catch (Exception e) {
            log.warn("Redis read failed for key '{}', falling back to DB: {}", cacheKey, e.getMessage());
        }

        // 2. Validate current user profile
        FitnessProfile currentProfile = fitnessProfileRepository
                .findByUserId(currentUserId)
                .orElseThrow(() -> new AppException(HttpStatus.NOT_FOUND,
                        "Fitness profile not found for current user"));

        if (!currentProfile.isProfileComplete()) {
            throw new AppException(HttpStatus.NOT_FOUND,
                    "Complete your fitness profile before viewing matches");
        }

        // 3. Build set of already-engaged user IDs (PENDING or ACCEPTED)
        List<Match> existingMatches = matchRepository
                .findAllByUserAIdOrUserBIdAndStatus(
                        currentUserId, currentUserId, MatchStatus.PENDING);
        existingMatches.addAll(matchRepository
                .findAllByUserAIdOrUserBIdAndStatus(
                        currentUserId, currentUserId, MatchStatus.ACCEPTED));

        Set<String> excludedUserIds = existingMatches.stream()
                .flatMap(m -> java.util.stream.Stream.of(m.getUserA().getId(), m.getUserB().getId()))
                .filter(id -> !id.equals(currentUserId))
                .collect(Collectors.toSet());

        // 4. Fetch candidate profiles
        List<FitnessProfile> candidates = fitnessProfileRepository
                .findByIsProfileCompleteTrue()
                .stream()
                .filter(p -> !p.getUser().getId().equals(currentUserId))
                .filter(p -> !excludedUserIds.contains(p.getUser().getId()))
                .collect(Collectors.toList());

        // 5. Score, filter, sort, take top N
        List<MatchResponse> result = candidates.stream()
                .map(candidate -> {
                    double score = scoreCalculator.calculate(currentProfile, candidate);
                    return buildSyntheticMatchResponse(currentUserId, candidate, score);
                })
                .filter(r -> r.getCompatibilityScore() >= MIN_SCORE)
                .sorted((a, b) -> Double.compare(b.getCompatibilityScore(), a.getCompatibilityScore()))
                .limit(TOP_N)
                .collect(Collectors.toList());

        // 6. Cache result
        try {
            String json = objectMapper.writeValueAsString(result);
            redisTemplate.opsForValue().set(cacheKey, json, CACHE_TTL_HOURS, TimeUnit.HOURS);
        } catch (Exception e) {
            log.warn("Redis write failed for key '{}': {}", cacheKey, e.getMessage());
        }
       log.info(result.toString());
        return result;
    }

    // ── b) Request a match ───────────────────────────────────────────────────

    public Match requestMatch(String fromUserId, String toUserId) {
        // Guard: cannot send a match request to yourself
        if (fromUserId.equals(toUserId)) {
            throw new AppException(HttpStatus.BAD_REQUEST,
                    "You cannot send a match request to yourself");
        }

        User fromUser = userRepository.findById(fromUserId)
                .orElseThrow(() -> new AppException(HttpStatus.NOT_FOUND, "Sender not found"));
        User toUser = userRepository.findById(toUserId)
                .orElseThrow(() -> new AppException(HttpStatus.NOT_FOUND,
                        "User not found: " + toUserId));

        // Lexicographic ordering: lower UUID string = userA
        String userAId = fromUserId.compareTo(toUserId) <= 0 ? fromUserId : toUserId;
        String userBId = fromUserId.compareTo(toUserId) <= 0 ? toUserId : fromUserId;

        if (matchRepository.existsByUserAIdAndUserBId(userAId, userBId)) {
            throw new AppException(HttpStatus.CONFLICT,
                    "Match already exists between these users");
        }

        User userA = fromUserId.equals(userAId) ? fromUser : toUser;
        User userB = fromUserId.equals(userBId) ? fromUser : toUser;

        // Calculate score between the two profiles (best-effort; defaults to 0 if profiles missing)
        double score = 0.0;
        try {
            Optional<FitnessProfile> profileA = fitnessProfileRepository.findByUserId(userAId);
            Optional<FitnessProfile> profileB = fitnessProfileRepository.findByUserId(userBId);
            if (profileA.isPresent() && profileB.isPresent()) {
                score = scoreCalculator.calculate(profileA.get(), profileB.get());
            }
        } catch (Exception e) {
            log.warn("Could not calculate score for match {}/{}: {}", userAId, userBId, e.getMessage());
        }

        Match match = Match.builder()
                .userA(userA)
                .userB(userB)
                .score(score)
                .status(MatchStatus.PENDING)
                .initiatedBy(fromUser)
                .build();

        match = matchRepository.save(match);

        // Publish Kafka event for match requested
        try {
            com.fitconnect.dto.match.MatchRequestedEvent event = new com.fitconnect.dto.match.MatchRequestedEvent(
                    match.getId(),
                    fromUser.getId(),
                    fromUser.getName(),
                    toUser.getId(),
                    toUser.getName(),
                    match.getScore() != null ? match.getScore() : 0.0,
                    LocalDateTime.now());
            kafkaTemplate.send(KafkaProducerConfig.MATCH_REQUESTED_TOPIC, match.getId(), event);
        } catch (Exception e) {
            log.error("Kafka publish failed for match request {}: {}", match.getId(), e.getMessage());
        }

        return match;
    }

    // ── c) Respond to a match ────────────────────────────────────────────────

    public Match respondToMatch(String matchId, String respondingUserId, MatchStatus status) {
        Match match = matchRepository.findById(matchId)
                .orElseThrow(() -> new AppException(HttpStatus.NOT_FOUND, "Match not found"));

        // The receiver is whoever did NOT initiate the request — userA/userB are
        // assigned by lexicographic UUID order, so checking getUserB() was wrong 50% of the time.
        if (match.getInitiatedBy().getId().equals(respondingUserId)) {
            throw new AppException(HttpStatus.FORBIDDEN,
                    "You are not authorized to respond to this match request");
        }

        if (status == MatchStatus.PENDING) {
            throw new AppException(HttpStatus.BAD_REQUEST,
                    "Invalid status: only ACCEPTED or REJECTED are allowed");
        }

        match.setStatus(status);

        if (status == MatchStatus.ACCEPTED) {
            // Publish Kafka event — never fail the response if Kafka is down
            try {
                MatchEvent event = new MatchEvent(
                        match.getId(),
                        match.getUserA().getId(),
                        match.getUserA().getName(),
                        match.getUserB().getId(),
                        match.getUserB().getName(),
                        match.getScore() != null ? match.getScore() : 0.0,
                        LocalDateTime.now());
                kafkaTemplate.send(KafkaProducerConfig.MATCH_CREATED_TOPIC, match.getId(), event);
            } catch (Exception e) {
                log.error("Kafka publish failed for match {}: {}", matchId, e.getMessage());
            }

            // Invalidate Redis cache for both users
            invalidateMatchCache(match.getUserA().getId());
            invalidateMatchCache(match.getUserB().getId());
        }

        return matchRepository.save(match);
    }

    // ── d) Get accepted buddies ──────────────────────────────────────────────

    @Transactional(readOnly = true)
    public List<MatchResponse> getAcceptedBuddies(String userId) {
        List<Match> matches = matchRepository
                .findAllByUserAIdOrUserBId(userId, userId)
                .stream()
                .filter(m -> m.getStatus() == MatchStatus.ACCEPTED)
                .collect(Collectors.toList());

        return matches.stream()
                .map(m -> buildMatchResponse(m, userId))
                .collect(Collectors.toList());
    }

    // ── e) Get incoming requests ─────────────────────────────────────────────

    @Transactional(readOnly = true)
    public List<MatchResponse> getIncomingRequests(String userId) {
        // Use initiatedBy to determine receiver — userA/userB slots are assigned by
        // lexicographic UUID ordering, so querying on userB alone only worked when
        // the receiver happened to have the larger UUID (50% of cases).
        return matchRepository
                .findIncomingRequestsForUser(userId)
                .stream()
                .map(m -> buildMatchResponse(m, userId))
                .collect(Collectors.toList());
    }

    // ── f) Invalidate cache ───────────────────────────────────────────────────

    public void invalidateMatchCache(String userId) {
        try {
            redisTemplate.delete(CACHE_KEY_PREFIX + userId);
        } catch (Exception e) {
            log.warn("Redis cache invalidation failed for user {}: {}", userId, e.getMessage());
        }
    }

    // ── g) Public response builder (used by controller) ──────────────────────

    /**
     * Re-fetches the Match by ID in a fresh read-only transaction and builds
     * a MatchResponse. This avoids {@code LazyInitializationException} when
     * the controller calls this after a prior write transaction has closed
     * (leaving userA/userB as detached Hibernate proxies).
     */
    @Transactional(readOnly = true)
    public MatchResponse toMatchResponse(String matchId, String viewerUserId) {
        Match match = matchRepository.findById(matchId)
                .orElseThrow(() -> new AppException(HttpStatus.NOT_FOUND, "Match not found"));
        return buildMatchResponse(match, viewerUserId);
    }

    // ── Private helpers ───────────────────────────────────────────────────────

    /**
     * Builds a MatchResponse from an existing Match entity for a specific viewer.
     * The "other" user is whichever of userA/userB is NOT the viewer.
     * Never throws NPE even if the other user has no FitnessProfile.
     */
    private MatchResponse buildMatchResponse(Match match, String viewerUserId) {
        User otherUser = match.getUserA().getId().equals(viewerUserId)
                ? match.getUserB()
                : match.getUserA();

        FitnessProfile otherProfile = null;
        try {
            otherProfile = fitnessProfileRepository
                    .findByUserId(otherUser.getId())
                    .orElse(null);
        } catch (Exception e) {
            log.warn("Could not load profile for user {}: {}", otherUser.getId(), e.getMessage());
        }

        double rawScore = match.getScore() != null ? match.getScore() : 0.0;

        MatchResponse.MatchResponseBuilder builder = MatchResponse.builder()
                .matchId(match.getId())
                .userId(otherUser.getId())
                .userName(otherUser.getName())
                .userAvatarUrl(otherUser.getAvatarUrl())
                .compatibilityScore(rawScore)
                .compatibilityPercent((int) (rawScore * 100))
                .status(match.getStatus());

        if (otherProfile != null) {
            builder.fitnessGoal(otherProfile.getFitnessGoal())
                   .fitnessLevel(otherProfile.getFitnessLevel())
                   .workoutDays(otherProfile.getWorkoutDays() != null
                           ? otherProfile.getWorkoutDays() : Collections.emptyList())
                   .preferredTime(otherProfile.getPreferredTime())
                   .workoutTypes(otherProfile.getWorkoutTypes() != null
                           ? otherProfile.getWorkoutTypes() : Collections.emptyList())
                   .city(otherProfile.getCity());
        }

        return builder.build();
    }

    /**
     * Builds a MatchResponse for a candidate profile during top-match computation
     * (no Match entity exists yet — matchId is null, status is null).
     */
    private MatchResponse buildSyntheticMatchResponse(String viewerUserId,
                                                       FitnessProfile candidate,
                                                       double score) {
        User otherUser = candidate.getUser();
        return MatchResponse.builder()
                .matchId(null)
                .userId(otherUser.getId())
                .userName(otherUser.getName())
                .userAvatarUrl(otherUser.getAvatarUrl())
                .fitnessGoal(candidate.getFitnessGoal())
                .fitnessLevel(candidate.getFitnessLevel())
                .workoutDays(candidate.getWorkoutDays() != null
                        ? candidate.getWorkoutDays() : Collections.emptyList())
                .preferredTime(candidate.getPreferredTime())
                .workoutTypes(candidate.getWorkoutTypes() != null
                        ? candidate.getWorkoutTypes() : Collections.emptyList())
                .city(candidate.getCity())
                .compatibilityScore(score)
                .compatibilityPercent((int) (score * 100))
                .status(null)
                .build();
    }

    /**
     * Returns a JPA-managed proxy for the given user ID.
     * {@code getReferenceById()} issues NO SQL — it creates a Hibernate proxy
     * whose FK value is set correctly when the owning entity is flushed.
     * Throws {@link jakarta.persistence.EntityNotFoundException} on first access
     * if the ID does not exist, which is acceptable here since callers always
     * validate IDs before reaching this point.
     */
    private User userRef(String userId) {
        return userRepository.getReferenceById(userId);
    }
}
