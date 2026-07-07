package com.fitconnect.dto.profile;

import com.fitconnect.entities.FitnessGoal;
import com.fitconnect.entities.FitnessLevel;
import com.fitconnect.entities.FitnessProfile;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProfileSummaryResponse {

    private String id;
    private String userId;
    private String userName;
    private String userAvatarUrl;

    private FitnessGoal fitnessGoal;
    private FitnessLevel fitnessLevel;
    private String city;

    private List<String> workoutTypes;

    private boolean isProfileComplete;

    public static ProfileSummaryResponse fromEntity(FitnessProfile profile) {
        return ProfileSummaryResponse.builder()
                .id(profile.getId())
                .userId(profile.getUser().getId())
                .userName(profile.getUser().getName())
                .userAvatarUrl(profile.getUser().getAvatarUrl())
                .fitnessGoal(profile.getFitnessGoal())
                .fitnessLevel(profile.getFitnessLevel())
                .city(profile.getCity())
                .workoutTypes(profile.getWorkoutTypes())
                .isProfileComplete(profile.isProfileComplete())
                .build();
    }
}
