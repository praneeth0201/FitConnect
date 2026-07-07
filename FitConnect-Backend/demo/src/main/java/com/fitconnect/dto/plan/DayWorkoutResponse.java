package com.fitconnect.dto.plan;

import lombok.AllArgsConstructor;
import lombok.Data;

import java.util.List;

@Data
@AllArgsConstructor
public class DayWorkoutResponse {
    private String day;
    private String focus;
    private String estimatedDuration;
    private List<Exercise> exercises;
    private Integer weekNumber;
    private boolean isRestDay;
}
