package com.fitconnect.ratelimit;

import com.fitconnect.exception.RateLimitExceededException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.util.concurrent.TimeUnit;

/**
 * Implements a fixed 1-minute sliding-bucket rate limiter backed by Redis.
 *
 * <p>Key pattern: {@code ratelimit:{userId}:{minuteEpoch}}
 * where {@code minuteEpoch = System.currentTimeMillis() / 60_000}.
 * Each key lives for exactly 60 seconds.
 *
 * <p>Fail-open: if Redis is unavailable the request is always allowed.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class RateLimitService {

    private final StringRedisTemplate stringRedisTemplate;

    /**
     * Checks whether the given user has exceeded {@code maxRequests} in the
     * current 1-minute bucket.  Throws {@link RateLimitExceededException} when
     * the limit is breached; otherwise returns normally.
     *
     * @param userId      identifier of the authenticated user
     * @param maxRequests maximum calls allowed per minute
     */
    public void checkRateLimit(String userId, int maxRequests) {
        try {
            long minuteEpoch = System.currentTimeMillis() / 60_000L;
            String key = "ratelimit:" + userId + ":" + minuteEpoch;

            Long count = stringRedisTemplate.opsForValue().increment(key);

            // First increment — set the expiry so the key auto-cleans after the window
            if (count != null && count == 1L) {
                stringRedisTemplate.expire(key, 60, TimeUnit.SECONDS);
            }

            if (count != null && count > maxRequests) {
                log.warn("Rate limit exceeded for user {} — count={}, max={}", userId, count, maxRequests);
                throw new RateLimitExceededException();
            }

        } catch (RateLimitExceededException ex) {
            // Re-throw — this is an intentional application-level rejection, not a Redis failure
            throw ex;
        } catch (Exception ex) {
            // Redis is down or unreachable — fail open so legitimate users are not blocked
            log.warn("RateLimitService: Redis unavailable, skipping rate limit check — {}", ex.getMessage());
        }
    }
}
