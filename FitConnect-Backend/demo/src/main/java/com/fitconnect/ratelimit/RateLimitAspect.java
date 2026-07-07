package com.fitconnect.ratelimit;

import com.fitconnect.entities.User;
import com.fitconnect.exception.RateLimitExceededException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.Around;
import org.aspectj.lang.annotation.Aspect;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

/**
 * AOP aspect that enforces the {@link RateLimit} annotation.
 *
 * <p>Execution order:
 * <ol>
 *   <li>Extract the current user from {@link SecurityContextHolder}.</li>
 *   <li>If no authenticated user is present, skip rate limiting and proceed.</li>
 *   <li>Call {@link RateLimitService#checkRateLimit} — throws
 *       {@link RateLimitExceededException} if limit is breached.</li>
 *   <li>Otherwise delegate to the actual controller method.</li>
 * </ol>
 *
 * <p>Requires {@code @EnableAspectJAutoProxy} on a configuration class
 * (already enabled via {@link com.fitconnect.config.AopConfig}).
 */
@Aspect
@Component
@RequiredArgsConstructor
@Slf4j
public class RateLimitAspect {

    private final RateLimitService rateLimitService;

    @Around("@annotation(rateLimit)")
    public Object enforce(ProceedingJoinPoint joinPoint, RateLimit rateLimit) throws Throwable {
        try {
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();

            if (auth == null || !auth.isAuthenticated() || !(auth.getPrincipal() instanceof User)) {
                // No authenticated user in context — skip rate limiting silently
                log.debug("RateLimitAspect: no auth context, skipping rate limit");
                return joinPoint.proceed();
            }

            String userId = ((User) auth.getPrincipal()).getId();
            rateLimitService.checkRateLimit(userId, rateLimit.maxRequests());

        } catch (RateLimitExceededException ex) {
            // Propagate to GlobalExceptionHandler → 429
            throw ex;
        } catch (Exception ex) {
            // Any unexpected error in aspect logic must never block the request
            log.warn("RateLimitAspect: unexpected error, proceeding without rate limit — {}", ex.getMessage());
        }

        return joinPoint.proceed();
    }
}
