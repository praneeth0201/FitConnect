package com.fitconnect.websocket;

import java.security.Principal;

/**
 * Lightweight {@link Principal} implementation that wraps a FitConnect user ID.
 * Attached to the STOMP session during WebSocket authentication so that
 * {@code Principal#getName()} reliably returns the authenticated user's UUID.
 */
public class StompPrincipal implements Principal {

    private final String userId;

    public StompPrincipal(String userId) {
        this.userId = userId;
    }

    @Override
    public String getName() {
        return userId;
    }
}
