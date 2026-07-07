package com.fitconnect.websocket;

import com.fitconnect.dao.UserRepository;
import com.fitconnect.entities.User;
import com.fitconnect.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.MessagingException;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.stereotype.Component;

import java.util.List;

/**
 * Validates JWT tokens on STOMP CONNECT frames and attaches an authenticated
 * {@link StompPrincipal} to the WebSocket session.
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class WebSocketAuthInterceptor implements ChannelInterceptor {

    private final JwtUtil jwtUtil;
    private final UserRepository userRepository;

    @Override
    public Message<?> preSend(Message<?> message, MessageChannel channel) {
        StompHeaderAccessor accessor = org.springframework.messaging.support.MessageHeaderAccessor.getAccessor(message, StompHeaderAccessor.class);

        if (accessor != null && StompCommand.CONNECT.equals(accessor.getCommand())) {
            try {
                // ── 1. Extract Authorization header ──────────────────────────
                List<String> authHeaders = accessor.getNativeHeader("Authorization");
                if (authHeaders == null || authHeaders.isEmpty()) {
                    throw new MessagingException("Missing Authorization header");
                }

                String bearerToken = authHeaders.get(0);
                if (bearerToken == null || !bearerToken.startsWith("Bearer ")) {
                    throw new MessagingException("Authorization header must start with 'Bearer '");
                }
                String token = bearerToken.substring(7);

                // ── 2. Validate token ─────────────────────────────────────────
                jwtUtil.isValid(token);

                // ── 3. Load user from DB ──────────────────────────────────────
                String email = jwtUtil.extractEmail(token);
                User user = userRepository.findByEmail(email)
                        .orElseThrow(() -> new MessagingException("User not found for email: " + email));

                // ── 4. Attach principal to session ────────────────────────────
                accessor.setUser(new StompPrincipal(user.getId()));
                log.info("WebSocket authenticated for user: {}", user.getId());

            } catch (MessagingException ex) {
                log.error("WebSocket authentication failed: {}", ex.getMessage());
                throw ex;
            } catch (Exception ex) {
                log.error("WebSocket authentication error: {}", ex.getMessage(), ex);
                throw new MessagingException("Invalid or expired token", ex);
            }
        }

        // Always return the message — non-CONNECT frames pass through unchanged.
        return message;
    }
}
