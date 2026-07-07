package com.fitconnect.dto.profile;

import com.fitconnect.entities.FitnessGoal;
import com.fitconnect.entities.FitnessLevel;
import com.fitconnect.entities.FitnessProfile;
import com.fitconnect.entities.Gender;
import com.fitconnect.entities.PreferredTime;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProfileResponse {

    private String id;
    private String userId;
    private String userName;
    private String userAvatarUrl;

    private FitnessGoal fitnessGoal;
    private FitnessLevel fitnessLevel;
    private PreferredTime preferredTime;
    private Gender gender;

    private List<String> workoutDays;
    private List<String> workoutTypes;

    private String city;
    private Double latitude;
    private Double longitude;

    private String bio;
    private Integer age;
    private boolean isProfileComplete;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public static ProfileResponse fromEntity(FitnessProfile profile) {
        return ProfileResponse.builder()
                .id(profile.getId())
                .userId(profile.getUser().getId())
                .userName(profile.getUser().getName())
                .userAvatarUrl(profile.getUser().getAvatarUrl())
                .fitnessGoal(profile.getFitnessGoal())
                .fitnessLevel(profile.getFitnessLevel())
                .preferredTime(profile.getPreferredTime())
                .gender(profile.getGender())
                .workoutDays(profile.getWorkoutDays())
                .workoutTypes(profile.getWorkoutTypes())
                .city(profile.getCity())
                .latitude(profile.getLatitude())
                .longitude(profile.getLongitude())
                .bio(profile.getBio())
                .age(profile.getAge())
                .isProfileComplete(profile.isProfileComplete())
                .createdAt(profile.getCreatedAt())
                .updatedAt(profile.getUpdatedAt())
                .build();
    }
}
