package com.fitconnect.controller;

import com.fitconnect.ratelimit.RateLimit;
import com.fitconnect.dto.plan.DayWorkoutResponse;
import com.fitconnect.dto.plan.GeneratePlanResponse;
import com.fitconnect.dto.plan.WorkoutPlanResponse;
import com.fitconnect.entities.User;
import com.fitconnect.exception.AppException;
import com.fitconnect.services.plan.WorkoutPlanService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/plans/workout")
@RequiredArgsConstructor
public class WorkoutPlanController {

    private final WorkoutPlanService workoutPlanService;

    @PostMapping("/generate")
    @RateLimit(maxRequests = 3)
    public ResponseEntity<GeneratePlanResponse> generatePlan(@AuthenticationPrincipal User user) {
        GeneratePlanResponse response = workoutPlanService.generatePlan(user.getId());
        return ResponseEntity.status(HttpStatus.ACCEPTED).body(response);
    }

    @GetMapping("/current")
    public ResponseEntity<WorkoutPlanResponse> getCurrentPlan(@AuthenticationPrincipal User user) {
        WorkoutPlanResponse response = workoutPlanService.getCurrentPlan(user.getId());
        if (response == null) {
            throw new AppException(HttpStatus.NOT_FOUND, "No active workout plan found");
        }
        return ResponseEntity.ok(response);
    }

    @GetMapping("/day/{dayName}")
    public ResponseEntity<DayWorkoutResponse> getDayWorkout(
            @AuthenticationPrincipal User user,
            @PathVariable String dayName) {
        DayWorkoutResponse response = workoutPlanService.getDayWorkout(user.getId(), dayName);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/complete")
    public ResponseEntity<WorkoutPlanResponse> completeCurrentWeek(@AuthenticationPrincipal User user) {
        WorkoutPlanResponse response = workoutPlanService.completeCurrentWeek(user.getId());
        return ResponseEntity.ok(response);
    }

    @GetMapping("/history")
    public ResponseEntity<List<WorkoutPlanResponse>> getPlanHistory(@AuthenticationPrincipal User user) {
        List<WorkoutPlanResponse> response = workoutPlanService.getPlanHistory(user.getId());
        return ResponseEntity.ok(response);
    }
}
