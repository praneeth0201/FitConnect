package com.fitconnect.dto.plan;

import com.fitconnect.entities.plan.PlanStatus;
import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class GeneratePlanResponse {
    private String planId;
    private Integer weekNumber;
    private PlanStatus status;
    private String message;
}
