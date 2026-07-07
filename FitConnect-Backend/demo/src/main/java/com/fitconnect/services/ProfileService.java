package com.fitconnect.services;

import com.fitconnect.entities.FitnessGoal;
import com.fitconnect.entities.FitnessLevel;
import com.fitconnect.entities.FitnessProfile;
import com.fitconnect.dao.FitnessProfileRepository;

import com.fitconnect.dao.UserRepository;
import com.fitconnect.dto.profile.ProfileRequest;
import com.fitconnect.dto.profile.ProfileResponse;
import com.fitconnect.dto.profile.ProfileSummaryResponse;
import com.fitconnect.entities.User;
import com.fitconnect.exception.AppException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class ProfileService {

    private final FitnessProfileRepository profileRepository;
    private final UserRepository userRepository;
    private final MatchService matchService;

    // ─── Create or Update ─────────────────────────────────────────────────────

    public ProfileResponse createOrUpdate(String email, ProfileRequest req) {
        User user = findUserByEmail(email);

        FitnessProfile profile = profileRepository.findByUserId(user.getId())
                .orElse(FitnessProfile.builder()
                        .user(user)
                        .build());

        // Map all request fields onto the entity (works for both create & update)
        profile.setFitnessGoal(req.getFitnessGoal());
        profile.setFitnessLevel(req.getFitnessLevel());
        profile.setWorkoutDays(req.getWorkoutDays());
        profile.setPreferredTime(req.getPreferredTime());
        profile.setWorkoutTypes(req.getWorkoutTypes());
        profile.setGender(req.getGender());
        profile.setCity(req.getCity().trim());
        profile.setLatitude(req.getLatitude());
        profile.setLongitude(req.getLongitude());
        profile.setBio(req.getBio());
        profile.setAge(req.getAge());
        profile.setProfileComplete(true);

        FitnessProfile saved = profileRepository.save(profile);
        log.info("Profile saved for user {}", email);

        // Invalidate cached match results so the next GET /api/matches recomputes fresh scores.
        // Wrapped in try/catch: Redis being down must never prevent the profile response.
        try {
            matchService.invalidateMatchCache(user.getId());
            log.debug("Match cache invalidated for user {}", user.getId());
        } catch (Exception ex) {
            log.warn("Could not invalidate match cache for user {} — Redis may be down: {}", user.getId(), ex.getMessage());
        }

        return ProfileResponse.fromEntity(saved);
    }

    // ─── Get by Email ─────────────────────────────────────────────────────────

    @Transactional(readOnly = true)
    public ProfileResponse getByEmail(String email) {
        User user = findUserByEmail(email);
        FitnessProfile profile = profileRepository.findByUserId(user.getId())
                .orElseThrow(() -> new AppException(HttpStatus.NOT_FOUND, "Profile not found"));
        return ProfileResponse.fromEntity(profile);
    }

    // ─── Get by UserId ────────────────────────────────────────────────────────

    @Transactional(readOnly = true)
    public ProfileResponse getByUserId(String userId) {
        FitnessProfile profile = profileRepository.findByUserId(userId)
                .orElseThrow(() -> new AppException(HttpStatus.NOT_FOUND, "Profile not found"));
        return ProfileResponse.fromEntity(profile);
    }

    // ─── Search ───────────────────────────────────────────────────────────────

    @Transactional(readOnly = true)
    public List<ProfileSummaryResponse> searchProfiles(String city, FitnessGoal goal, FitnessLevel level) {
        List<FitnessProfile> results;

        if (goal != null && city != null && !city.isBlank()) {
            results = profileRepository.findByFitnessGoalAndCity(goal, city.trim());
        } else if (level != null && city != null && !city.isBlank()) {
            results = profileRepository.findByFitnessLevelAndCity(level, city.trim());
        } else if (city != null && !city.isBlank()) {
            results = profileRepository.findByCity(city.trim());
        } else {
            results = profileRepository.findAll();
        }

        return results.stream()
                .filter(FitnessProfile::isProfileComplete)
                .map(ProfileSummaryResponse::fromEntity)
                .collect(Collectors.toList());
    }

    // ─── Profile Complete Check ───────────────────────────────────────────────

    @Transactional(readOnly = true)
    public boolean isProfileComplete(String email) {
        User user = findUserByEmail(email);
        return profileRepository.findByUserId(user.getId())
                .map(FitnessProfile::isProfileComplete)
                .orElse(false);
    }

    // ─── Helpers ──────────────────────────────────────────────────────────────

    private User findUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new AppException(HttpStatus.NOT_FOUND, "User not found"));
    }
}
