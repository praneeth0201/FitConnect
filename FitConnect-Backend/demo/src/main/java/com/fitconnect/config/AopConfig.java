package com.fitconnect.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.EnableAspectJAutoProxy;

/**
 * Activates Spring AOP support so that {@code @Aspect} beans such as
 * {@link com.fitconnect.ratelimit.RateLimitAspect} are intercepted correctly.
 *
 * <p>{@code proxyTargetClass = true} forces CGLIB subclass proxies which avoids
 * issues when controller classes do not implement an interface.
 */
@Configuration
@EnableAspectJAutoProxy(proxyTargetClass = true)
public class AopConfig {
    // No bean definitions needed — annotation does the work.
}
