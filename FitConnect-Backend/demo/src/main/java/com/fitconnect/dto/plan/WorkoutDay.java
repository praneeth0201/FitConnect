package com.fitconnect.dto.plan;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class WorkoutDay {
    private String day;
    private boolean isRestDay;
    private String focus;
    private String estimatedDuration;
    private List<Exercise> exercises;
}
