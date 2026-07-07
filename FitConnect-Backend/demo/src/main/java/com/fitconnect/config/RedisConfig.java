package com.fitconnect.config;

import com.fasterxml.jackson.annotation.JsonAutoDetect;
import com.fasterxml.jackson.annotation.PropertyAccessor;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.jsontype.impl.LaissezFaireSubTypeValidator;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.redis.connection.RedisConnectionFactory;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.serializer.Jackson2JsonRedisSerializer;
import org.springframework.data.redis.serializer.StringRedisSerializer;

/**
 * Redis bean configuration.
 *
 * <p>Two templates are provided:
 * <ul>
 *   <li>{@link StringRedisTemplate} — used for JWT blacklist, online presence,
 *       rate-limit counters (key=String, value=String).</li>
 *   <li>{@link RedisTemplate}{@code <String,Object>} — used for caching complex
 *       objects as JSON (e.g. match results).  Values are serialized using
 *       Jackson with {@link JavaTimeModule} so {@code LocalDateTime} fields
 *       round-trip correctly.</li>
 * </ul>
 *
 * <p>Connection details are read from {@code spring.data.redis.host} and
 * {@code spring.data.redis.port} in {@code application.properties}.
 */
@Configuration
public class RedisConfig {

    /**
     * String-only template — used for simple key/value operations
     * (JWT blacklist, online presence TTL keys, rate-limit counters).
     */
    @Bean
    public StringRedisTemplate stringRedisTemplate(RedisConnectionFactory connectionFactory) {
        StringRedisTemplate template = new StringRedisTemplate(connectionFactory);
        template.setKeySerializer(new StringRedisSerializer());
        template.setValueSerializer(new StringRedisSerializer());
        template.afterPropertiesSet();
        return template;
    }

    /**
     * Generic Object template for JSON-serialized values (e.g. cached match lists).
     * ObjectMapper is configured with:
     * <ul>
     *   <li>{@link JavaTimeModule} — handles {@code LocalDateTime} / {@code LocalDate}.</li>
     *   <li>Default typing (NON_FINAL) — preserves concrete types through the
     *       serialization boundary so deserialization works without explicit type hints.</li>
     * </ul>
     */
    @Bean
    public RedisTemplate<String, Object> redisTemplate(RedisConnectionFactory connectionFactory) {
        RedisTemplate<String, Object> template = new RedisTemplate<>();
        template.setConnectionFactory(connectionFactory);

        StringRedisSerializer stringSerializer = new StringRedisSerializer();
        template.setKeySerializer(stringSerializer);
        template.setHashKeySerializer(stringSerializer);

        ObjectMapper objectMapper = new ObjectMapper();
        // Register JavaTimeModule so LocalDateTime / LocalDate serialize correctly
        objectMapper.registerModule(new JavaTimeModule());
        objectMapper.setVisibility(PropertyAccessor.ALL, JsonAutoDetect.Visibility.ANY);
        objectMapper.activateDefaultTyping(
                LaissezFaireSubTypeValidator.instance,
                ObjectMapper.DefaultTyping.NON_FINAL
        );

        Jackson2JsonRedisSerializer<Object> jsonSerializer =
                new Jackson2JsonRedisSerializer<>(objectMapper, Object.class);

        template.setValueSerializer(jsonSerializer);
        template.setHashValueSerializer(jsonSerializer);
        template.afterPropertiesSet();
        return template;
    }
}
