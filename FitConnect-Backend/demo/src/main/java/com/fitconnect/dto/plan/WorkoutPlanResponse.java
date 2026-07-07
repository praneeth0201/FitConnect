package com.fitconnect.dto.plan;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class WorkoutPlanResponse {
    private String id;
    private Integer weekNumber;
    private String status;
    private WorkoutPlanContent planContent;
    private LocalDateTime createdAt;
    private LocalDateTime completedAt;
    private boolean isCurrentWeek;
}
