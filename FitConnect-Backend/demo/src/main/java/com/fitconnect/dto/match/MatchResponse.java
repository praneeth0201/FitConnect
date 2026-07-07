package com.fitconnect.dto.match;

import com.fitconnect.entities.MatchStatus;
import com.fitconnect.entities.FitnessGoal;
import com.fitconnect.entities.FitnessLevel;
import com.fitconnect.entities.PreferredTime;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MatchResponse {

    private String matchId;

    /** The OTHER user's id (not the requester). */
    private String userId;

    private String userName;
    private String userAvatarUrl;

    private FitnessGoal fitnessGoal;
    private FitnessLevel fitnessLevel;
    private List<String> workoutDays;
    private PreferredTime preferredTime;
    private List<String> workoutTypes;
    private String city;

    /** Raw compatibility score, e.g. 0.872 */
    private double compatibilityScore;

    /** Score as whole-number percent, e.g. 87 */
    private int compatibilityPercent;

    private MatchStatus status;
}
