package com.fitconnect.exception;

/**
 * Thrown when a user exceeds the allowed request rate for a rate-limited endpoint.
 * Handled by {@link GlobalExceptionHandler} which maps it to HTTP 429.
 */
public class RateLimitExceededException extends RuntimeException {

    public RateLimitExceededException() {
        super("Rate limit exceeded. Please try again later.");
    }
}
