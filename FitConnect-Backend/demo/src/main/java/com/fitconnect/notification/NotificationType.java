package com.fitconnect.notification;

/**
 * Represents the type of notification that can be sent to a user.
 */
public enum NotificationType {

    /** Sent to a user when someone sends them a match request. */
    MATCH_REQUEST,

    /** Sent to both users when a match request is accepted. */
    MATCH_ACCEPTED,

    /** Sent to a user when they receive a new direct message. */
    NEW_MESSAGE
}
