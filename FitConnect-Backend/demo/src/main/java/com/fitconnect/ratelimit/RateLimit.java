package com.fitconnect.ratelimit;

import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

/**
 * Marks a controller method as rate-limited.
 * The {@link RateLimitAspect} intercepts calls to annotated methods and
 * delegates enforcement to {@link RateLimitService}.
 *
 * <p>Usage example:
 * <pre>{@code
 * @RateLimit(maxRequests = 10)
 * @PostMapping("/api/matches/request")
 * public ResponseEntity<?> requestMatch(...) { ... }
 * }</pre>
 */
@Target(ElementType.METHOD)
@Retention(RetentionPolicy.RUNTIME)
public @interface RateLimit {

    /**
     * Maximum number of requests allowed per minute window for a single user.
     * Defaults to 5.
     */
    int maxRequests() default 5;

    /**
     * Reserved for future use — the time-window multiplier in minutes.
     * Currently always treated as 1 minute by {@link RateLimitService}.
     */
    int perMinute() default 1;
}
