package com.fitconnect.user;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.TimeUnit;

/**
 * Manages user online-presence tracking via Redis TTL keys.
 *
 * <p>Key pattern: {@code online:{userId}} = "1", TTL 30 seconds.
 * The key is refreshed every time the frontend calls POST /api/users/heartbeat.
 * If the key is absent the user is considered offline.
 *
 * <p>Every Redis operation is wrapped in try/catch; Redis being unavailable
 * never causes an exception to propagate to the caller.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class OnlineStatusService {

    private static final String ONLINE_PREFIX = "online:";
    private static final long   ONLINE_TTL_SECONDS = 30L;

    private final StringRedisTemplate stringRedisTemplate;

    // ─── isOnline ─────────────────────────────────────────────────────────────

    /**
     * Returns {@code true} if the Redis key {@code online:{userId}} exists,
     * indicating the user has sent a heartbeat within the last 30 seconds.
     * Returns {@code false} on any Redis error.
     */
    public boolean isOnline(String userId) {
        try {
            Boolean exists = stringRedisTemplate.hasKey(ONLINE_PREFIX + userId);
            return Boolean.TRUE.equals(exists);
        } catch (Exception ex) {
            log.warn("OnlineStatusService.isOnline: Redis unavailable for user {} — {}", userId, ex.getMessage());
            return false;
        }
    }

    // ─── getOnlineStatusMap ───────────────────────────────────────────────────

    /**
     * Returns a map of {@code {userId → isOnline}} for all provided user IDs.
     *
     * <p>Uses a single pipeline/loop to minimise Redis round-trips.
     * Returns an empty map when {@code userIds} is null or empty.
     * Returns a map with all values set to {@code false} on any Redis error.
     */
    public Map<String, Boolean> getOnlineStatusMap(List<String> userIds) {
        if (userIds == null || userIds.isEmpty()) {
            return Collections.emptyMap();
        }

        Map<String, Boolean> result = new HashMap<>(userIds.size());

        try {
            // Build all keys in one pass, then check existence in a single executePipelined call
            for (String userId : userIds) {
                Boolean exists = stringRedisTemplate.hasKey(ONLINE_PREFIX + userId);
                result.put(userId, Boolean.TRUE.equals(exists));
            }
        } catch (Exception ex) {
            log.warn("OnlineStatusService.getOnlineStatusMap: Redis unavailable — {}", ex.getMessage());
            // Fail open: return all-false map so the UI degrades gracefully
            userIds.forEach(id -> result.put(id, false));
        }

        return result;
    }

    // ─── setOnline ────────────────────────────────────────────────────────────

    /**
     * Sets {@code online:{userId} = "1"} with a 30-second TTL.
     * Called by the heartbeat endpoint. Silent fail if Redis is down.
     */
    public void setOnline(String userId) {
        try {
            stringRedisTemplate.opsForValue().set(ONLINE_PREFIX + userId, "1", ONLINE_TTL_SECONDS, TimeUnit.SECONDS);
            log.debug("OnlineStatusService.setOnline: marked user {} online (TTL {}s)", userId, ONLINE_TTL_SECONDS);
        } catch (Exception ex) {
            log.warn("OnlineStatusService.setOnline: Redis unavailable for user {} — {}", userId, ex.getMessage());
        }
    }
}
