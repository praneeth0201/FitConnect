package com.fitconnect.ratelimit;

import com.fitconnect.exception.RateLimitExceededException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.ValueOperations;

import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

/**
 * Unit tests for {@link RateLimitService}.
 */
@ExtendWith(MockitoExtension.class)
class RateLimitServiceTest {

    private StringRedisTemplate stringRedisTemplate;

    @Mock
    private ValueOperations<String, String> valueOperations;

    private RateLimitService rateLimitService;

    private static final String TEST_USER_ID = "user-test-123";
    private static final int    MAX_REQUESTS = 5;

    private AtomicInteger expireCallCount;

    @BeforeEach
    void setUp() {
        expireCallCount = new AtomicInteger(0);

        // Anonymous subclass to avoid Mockito proxying issues on this JDK for StringRedisTemplate
        stringRedisTemplate = new StringRedisTemplate() {
            @Override
            public ValueOperations<String, String> opsForValue() {
                return valueOperations;
            }

            @Override
            public Boolean expire(String key, long timeout, TimeUnit unit) {
                if (timeout == 60 && unit == TimeUnit.SECONDS) {
                    expireCallCount.incrementAndGet();
                }
                return true;
            }
        };

        rateLimitService = new RateLimitService(stringRedisTemplate);
    }

    // ─── Happy path: calls 1-5 succeed ────────────────────────────────────────

    @Test
    @DisplayName("First 5 calls within a minute are allowed")
    void first5CallsAreAllowed() {
        when(valueOperations.increment(anyString()))
                .thenReturn(1L, 2L, 3L, 4L, 5L);

        for (int i = 1; i <= MAX_REQUESTS; i++) {
            assertDoesNotThrow(
                    () -> rateLimitService.checkRateLimit(TEST_USER_ID, MAX_REQUESTS),
                    "Call " + i + " should be allowed");
        }
    }

    // ─── Rate limit breach: 6th call throws ───────────────────────────────────

    @Test
    @DisplayName("6th call in the same minute throws RateLimitExceededException")
    void sixthCallThrowsRateLimitExceededException() {
        when(valueOperations.increment(anyString()))
                .thenReturn(1L, 2L, 3L, 4L, 5L, 6L);

        for (int i = 1; i <= MAX_REQUESTS; i++) {
            rateLimitService.checkRateLimit(TEST_USER_ID, MAX_REQUESTS);
        }

        assertThrows(
                RateLimitExceededException.class,
                () -> rateLimitService.checkRateLimit(TEST_USER_ID, MAX_REQUESTS),
                "6th call must throw RateLimitExceededException"
        );
    }

    // ─── Exception message ────────────────────────────────────────────────────

    @Test
    @DisplayName("RateLimitExceededException carries the correct message")
    void exceptionMessageIsCorrect() {
        when(valueOperations.increment(anyString())).thenReturn(6L);

        RateLimitExceededException ex = assertThrows(
                RateLimitExceededException.class,
                () -> rateLimitService.checkRateLimit(TEST_USER_ID, MAX_REQUESTS)
        );

        assertEquals("Rate limit exceeded. Please try again later.", ex.getMessage());
    }

    // ─── TTL is set on first increment ────────────────────────────────────────

    @Test
    @DisplayName("TTL of 60 seconds is set on the first increment (count == 1)")
    void ttlIsSetOnFirstIncrement() {
        when(valueOperations.increment(anyString())).thenReturn(1L);

        rateLimitService.checkRateLimit(TEST_USER_ID, MAX_REQUESTS);

        assertEquals(1, expireCallCount.get(), "Expire should have been called exactly once");
    }

    // ─── TTL is NOT set on subsequent increments ──────────────────────────────

    @Test
    @DisplayName("TTL is not reset on subsequent increments (count > 1)")
    void ttlIsNotResetOnSubsequentIncrements() {
        when(valueOperations.increment(anyString())).thenReturn(2L);

        rateLimitService.checkRateLimit(TEST_USER_ID, MAX_REQUESTS);

        assertEquals(0, expireCallCount.get(), "Expire should NOT have been called");
    }

    // ─── Fail-open when Redis is down ─────────────────────────────────────────

    @Test
    @DisplayName("Request is allowed (fail-open) when Redis throws an exception")
    void failOpenWhenRedisIsDown() {
        when(valueOperations.increment(anyString()))
                .thenThrow(new RuntimeException("Redis connection refused"));

        assertDoesNotThrow(
                () -> rateLimitService.checkRateLimit(TEST_USER_ID, MAX_REQUESTS),
                "Redis being down must not block the request"
        );
    }

    // ─── Key includes current minute epoch ────────────────────────────────────

    @Test
    @DisplayName("Redis key includes userId and the current minute epoch")
    void redisKeyContainsUserIdAndMinuteEpoch() {
        when(valueOperations.increment(anyString())).thenReturn(1L);

        rateLimitService.checkRateLimit(TEST_USER_ID, MAX_REQUESTS);

        long expectedMinuteEpoch = System.currentTimeMillis() / 60_000L;
        String expectedKey = "ratelimit:" + TEST_USER_ID + ":" + expectedMinuteEpoch;

        verify(valueOperations).increment(expectedKey);
    }
}
