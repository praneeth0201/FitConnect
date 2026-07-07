package com.fitconnect.controller;

import com.fitconnect.dto.profile.ProfileRequest;
import com.fitconnect.dto.profile.ProfileResponse;
import com.fitconnect.dto.profile.ProfileSummaryResponse;
import com.fitconnect.entities.User;
import com.fitconnect.entities.FitnessGoal;
import com.fitconnect.entities.FitnessLevel;
import com.fitconnect.services.ProfileService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/profile")
@RequiredArgsConstructor
public class ProfileController {

    private final ProfileService profileService;

    // ─── POST /api/profile ────────────────────────────────────────────────────
    /** Create a new fitness profile for the authenticated user. */
    @PostMapping
    public ResponseEntity<ProfileResponse> createProfile(
            @AuthenticationPrincipal User user,
            @RequestBody @Valid ProfileRequest request) {
        ProfileResponse response = profileService.createOrUpdate(user.getEmail(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    // ─── GET /api/profile/me ─────────────────────────────────────────────────
    /** Fetch the authenticated user's own profile. */
    @GetMapping("/me")
    public ResponseEntity<ProfileResponse> getMyProfile(
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(profileService.getByEmail(user.getEmail()));
    }

    // ─── GET /api/profile/{userId} ────────────────────────────────────────────
    /** Fetch any user's profile by their userId (public). */
    @GetMapping("/{userId}")
    public ResponseEntity<ProfileResponse> getProfileByUserId(
            @PathVariable String userId) {
        return ResponseEntity.ok(profileService.getByUserId(userId));
    }

    // ─── PUT /api/profile ─────────────────────────────────────────────────────
    /** Update the authenticated user's profile (idempotent upsert). */
    @PutMapping
    public ResponseEntity<ProfileResponse> updateProfile(
            @AuthenticationPrincipal User user,
            @RequestBody @Valid ProfileRequest request) {
        ProfileResponse response = profileService.createOrUpdate(user.getEmail(), request);
        return ResponseEntity.ok(response);
    }

    // ─── GET /api/profile/search ──────────────────────────────────────────────
    /** Search profiles by city, and optionally filter by fitnessGoal or fitnessLevel. */
    @GetMapping("/search")
    public ResponseEntity<List<ProfileSummaryResponse>> searchProfiles(
            @RequestParam(required = false) String city,
            @RequestParam(required = false) FitnessGoal goal,
            @RequestParam(required = false) FitnessLevel level) {
        return ResponseEntity.ok(profileService.searchProfiles(city, goal, level));
    }

    // ─── GET /api/profile/complete-status ────────────────────────────────────
    /** Returns true if the authenticated user has a complete profile. */
    @GetMapping("/complete-status")
    public ResponseEntity<Boolean> completeStatus(
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(profileService.isProfileComplete(user.getEmail()));
    }
}
