package com.fitconnect.entities;

import com.fitconnect.utils.MatchScoreCalculator;

public enum FitnessLevel {
    BEGINNER,
    INTERMEDIATE,
    ADVANCED;

    /**
     * Returns a numeric value used by MatchScoreCalculator for proximity scoring.
     * BEGINNER=1, INTERMEDIATE=2, ADVANCED=3
     */
    public int getValue() {
        return switch (this) {
            case BEGINNER     -> 1;
            case INTERMEDIATE -> 2;
            case ADVANCED     -> 3;
        };
    }
}
