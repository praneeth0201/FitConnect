package com.fitconnect.dto.plan;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class WorkoutPlanContent {
    private Integer weekNumber;
    private String theme;
    private String summary;
    private List<WorkoutDay> days;
    private List<String> weeklyTips;
    private String progressionNote;
    private String progressionFromLastWeek;
}
