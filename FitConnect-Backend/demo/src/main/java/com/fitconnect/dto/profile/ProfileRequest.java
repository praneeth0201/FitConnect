package com.fitconnect.dto.profile;

import com.fitconnect.entities.FitnessGoal;
import com.fitconnect.entities.FitnessLevel;
import com.fitconnect.entities.Gender;
import com.fitconnect.entities.PreferredTime;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProfileRequest {

    @NotNull(message = "Fitness goal is required")
    private FitnessGoal fitnessGoal;

    @NotNull(message = "Fitness level is required")
    private FitnessLevel fitnessLevel;

    /** Valid values: MON, TUE, WED, THU, FRI, SAT, SUN */
    @NotEmpty(message = "At least one workout day must be specified")
    private List<String> workoutDays;

    @NotNull(message = "Preferred time is required")
    private PreferredTime preferredTime;

    @NotEmpty(message = "At least one workout type must be specified")
    private List<String> workoutTypes;

    /** Optional */
    private Gender gender;

    @NotBlank(message = "City is required")
    private String city;

    /** Optional — decimal degrees */
    private Double latitude;

    /** Optional — decimal degrees */
    private Double longitude;

    @Size(max = 500, message = "Bio must not exceed 500 characters")
    private String bio;

    @Min(value = 16, message = "Minimum age is 16")
    @Max(value = 80, message = "Maximum age is 80")
    private Integer age;
}
