package com.fitconnect.utils;

import com.fitconnect.entities.Match;

import com.fitconnect.entities.FitnessLevel;
import com.fitconnect.entities.FitnessProfile;
import org.springframework.stereotype.Component;

import java.util.Collections;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Component
public class MatchScoreCalculator {

    // ── Weights (must sum to 1.0) ───────────────────────────────────────────
    private static final double WEIGHT_GOAL     = 0.30;
    private static final double WEIGHT_SCHEDULE = 0.25;
    private static final double WEIGHT_LEVEL    = 0.20;
    private static final double WEIGHT_LOCATION = 0.15;
    private static final double WEIGHT_WORKOUT  = 0.10;

    // ── Distance thresholds (km) ─────────────────────────────────────────────
    private static final double EARTH_RADIUS_KM = 6371.0;

    /**
     * Calculates a compatibility score in range [0.0, 1.0] between two
     * fitness profiles based on five weighted factors.
     */
    public double calculate(FitnessProfile a, FitnessProfile b) {
        double goalScore     = scoreGoal(a, b);
        double scheduleScore = scoreSchedule(a, b);
        double levelScore    = scoreLevel(a, b);
        double locationScore = scoreLocation(a, b);
        double workoutScore  = scoreWorkout(a, b);

        return (WEIGHT_GOAL     * goalScore)
             + (WEIGHT_SCHEDULE * scheduleScore)
             + (WEIGHT_LEVEL    * levelScore)
             + (WEIGHT_LOCATION * locationScore)
             + (WEIGHT_WORKOUT  * workoutScore);
    }

    // ── Factor: Goal Match ───────────────────────────────────────────────────
    private double scoreGoal(FitnessProfile a, FitnessProfile b) {
        if (a.getFitnessGoal() == null || b.getFitnessGoal() == null) {
            return 0.0;
        }
        return a.getFitnessGoal() == b.getFitnessGoal() ? 1.0 : 0.0;
    }

    // ── Factor: Schedule Overlap ─────────────────────────────────────────────
    private double scoreSchedule(FitnessProfile a, FitnessProfile b) {
        List<String> daysA = safe(a.getWorkoutDays());
        List<String> daysB = safe(b.getWorkoutDays());

        double jaccardDays = jaccardSimilarity(daysA, daysB);

        double bonus = 0.0;
        if (a.getPreferredTime() != null
                && a.getPreferredTime() == b.getPreferredTime()) {
            bonus = 0.3;
        }

        return Math.min(1.0, jaccardDays + bonus);
    }

    // ── Factor: Level Proximity ──────────────────────────────────────────────
    private double scoreLevel(FitnessProfile a, FitnessProfile b) {
        if (a.getFitnessLevel() == null || b.getFitnessLevel() == null) {
            return 0.0;
        }
        int diff = Math.abs(a.getFitnessLevel().getValue() - b.getFitnessLevel().getValue());
        return switch (diff) {
            case 0  -> 1.0;
            case 1  -> 0.5;
            default -> 0.0;
        };
    }

    // ── Factor: Location Proximity ───────────────────────────────────────────
    private double scoreLocation(FitnessProfile a, FitnessProfile b) {
        if (a.getLatitude() != null && a.getLongitude() != null
                && b.getLatitude() != null && b.getLongitude() != null) {
            double km = haversineKm(
                    a.getLatitude(), a.getLongitude(),
                    b.getLatitude(), b.getLongitude());
            if (km <= 5.0)  return 1.0;
            if (km <= 20.0) return 0.5;
            if (km <= 50.0) return 0.2;
            return 0.0;
        }

        // Fall back to city comparison
        if (a.getCity() != null && b.getCity() != null
                && a.getCity().equalsIgnoreCase(b.getCity())) {
            return 0.6;
        }
        return 0.0;
    }

    // ── Factor: Workout Interest Overlap ────────────────────────────────────
    private double scoreWorkout(FitnessProfile a, FitnessProfile b) {
        List<String> typesA = safe(a.getWorkoutTypes());
        List<String> typesB = safe(b.getWorkoutTypes());
        return jaccardSimilarity(typesA, typesB);
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    /**
     * Standard Haversine formula.
     * Returns the great-circle distance in kilometres between two points.
     */
    private double haversineKm(double lat1, double lon1, double lat2, double lon2) {
        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);

        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
                 + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                 * Math.sin(dLon / 2) * Math.sin(dLon / 2);

        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return EARTH_RADIUS_KM * c;
    }

    /**
     * Jaccard similarity = |intersection| / |union|.
     * Returns 0.0 when both lists are empty.
     */
    private double jaccardSimilarity(List<String> x, List<String> y) {
        if (x.isEmpty() && y.isEmpty()) return 0.0;

        Set<String> setX = new HashSet<>(x);
        Set<String> setY = new HashSet<>(y);

        Set<String> intersection = new HashSet<>(setX);
        intersection.retainAll(setY);

        Set<String> union = new HashSet<>(setX);
        union.addAll(setY);

        if (union.isEmpty()) return 0.0;
        return (double) intersection.size() / union.size();
    }

    /** Null-safe list accessor — returns empty list for null. */
    private List<String> safe(List<String> list) {
        return list != null ? list : Collections.emptyList();
    }
}
