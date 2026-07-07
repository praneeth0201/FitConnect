package com.fitconnect.services.plan;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fitconnect.ai.GeminiApiClient;
import com.fitconnect.ai.WorkoutPromptBuilder;
import com.fitconnect.dao.FitnessProfileRepository;
import com.fitconnect.dao.plan.WorkoutPlanRepository;
import com.fitconnect.dto.plan.*;
import com.fitconnect.entities.FitnessProfile;
import com.fitconnect.entities.plan.PlanStatus;
import com.fitconnect.entities.plan.WorkoutPlan;
import com.fitconnect.exception.AppException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.http.HttpStatus;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.concurrent.TimeUnit;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class WorkoutPlanService {

    private final WorkoutPlanRepository workoutPlanRepository;
    private final FitnessProfileRepository fitnessProfileRepository;
    private final GeminiApiClient geminiApiClient;
    private final WorkoutPromptBuilder workoutPromptBuilder;
    private final ObjectMapper objectMapper;
    private final StringRedisTemplate stringRedisTemplate;
    
    @Qualifier("redisTemplate")
    private final RedisTemplate<String, Object> redisTemplate;

    @Transactional
    public GeneratePlanResponse generatePlan(String userId) {
        if (workoutPlanRepository.existsByUserIdAndStatus(userId, PlanStatus.GENERATING)) {
            throw new AppException(HttpStatus.CONFLICT, "A plan is already being generated. Please wait.");
        }
        
        if (workoutPlanRepository.existsByUserIdAndStatus(userId, PlanStatus.READY)) {
            throw new AppException(HttpStatus.CONFLICT, "You already have an active plan. Complete it before generating a new one.");
        }

        Integer nextWeekNumber = workoutPlanRepository
                .findTopByUserIdAndStatusOrderByWeekNumberDesc(userId, PlanStatus.COMPLETED)
                .map(plan -> plan.getWeekNumber() + 1)
                .orElse(1);

        WorkoutPlan plan = WorkoutPlan.builder()
                .userId(userId)
                .weekNumber(nextWeekNumber)
                .status(PlanStatus.GENERATING)
                .build();
                
        plan = workoutPlanRepository.save(plan);

        // Async call
        generateAsync(plan, userId);

        return new GeneratePlanResponse(
                plan.getId(),
                plan.getWeekNumber(),
                PlanStatus.GENERATING,
                "Your workout plan is being generated. This takes about 10-15 seconds."
        );
    }

    @Async("taskExecutor")
    protected void generateAsync(WorkoutPlan plan, String userId) {
        try {
            FitnessProfile profile = fitnessProfileRepository.findByUserId(userId)
                    .orElseThrow(() -> new AppException(HttpStatus.NOT_FOUND, "Fitness profile not found"));

            String prompt;
            if (plan.getWeekNumber() == 1) {
                prompt = workoutPromptBuilder.buildWeek1Prompt(profile);
            } else {
                WorkoutPlan lastWeekPlan = workoutPlanRepository
                        .findTopByUserIdAndStatusOrderByWeekNumberDesc(userId, PlanStatus.COMPLETED)
                        .orElseThrow(() -> new AppException(HttpStatus.INTERNAL_SERVER_ERROR, "Previous completed plan not found"));
                prompt = workoutPromptBuilder.buildProgressivePrompt(profile, lastWeekPlan);
            }

            String responseJson = geminiApiClient.generateContent(prompt);
            
            // Validate JSON
            try {
                objectMapper.readValue(responseJson, WorkoutPlanContent.class);
            } catch (Exception e) {
                log.error("Failed to parse AI response into WorkoutPlanContent", e);
                plan.setStatus(PlanStatus.FAILED);
                workoutPlanRepository.save(plan);
                return;
            }

            plan.setContent(responseJson);
            plan.setStatus(PlanStatus.READY);
            workoutPlanRepository.save(plan);

            String cacheKey = "workout-plan:current:" + userId;
            stringRedisTemplate.opsForValue().set(cacheKey, plan.getId(), 7, TimeUnit.DAYS);
            
            log.info("Workout plan week {} generated successfully for user {}", plan.getWeekNumber(), userId);

        } catch (Exception e) {
            log.error("Exception during async plan generation", e);
            plan.setStatus(PlanStatus.FAILED);
            workoutPlanRepository.save(plan);
        }
    }

    public WorkoutPlanResponse getCurrentPlan(String userId) {
        String cacheKey = "workout-plan:current:" + userId;
        String cachedPlanId = stringRedisTemplate.opsForValue().get(cacheKey);

        WorkoutPlan plan = null;
        if (cachedPlanId != null) {
            plan = workoutPlanRepository.findById(cachedPlanId).orElse(null);
        }

        if (plan == null || (!plan.getStatus().equals(PlanStatus.READY) && !plan.getStatus().equals(PlanStatus.GENERATING))) {
            plan = workoutPlanRepository.findByUserIdAndStatus(userId, PlanStatus.READY)
                    .orElseGet(() -> workoutPlanRepository.findByUserIdAndStatus(userId, PlanStatus.GENERATING)
                            .orElse(null));
        }

        if (plan == null) {
            return null; // Let the frontend handle 404 or null state
        }

        WorkoutPlanResponse response = toResponse(plan);
        response.setCurrentWeek(true);
        return response;
    }

    public DayWorkoutResponse getDayWorkout(String userId, String dayName) {
        WorkoutPlan plan = workoutPlanRepository.findByUserIdAndStatus(userId, PlanStatus.READY)
                .orElseThrow(() -> new AppException(HttpStatus.NOT_FOUND, "No active workout plan found"));

        try {
            WorkoutPlanContent content = objectMapper.readValue(plan.getContent(), WorkoutPlanContent.class);
            WorkoutDay targetDay = content.getDays().stream()
                    .filter(d -> d.getDay().equalsIgnoreCase(dayName))
                    .findFirst()
                    .orElseThrow(() -> new AppException(HttpStatus.NOT_FOUND, "Workout not found for day: " + dayName));

            return new DayWorkoutResponse(
                    targetDay.getDay(),
                    targetDay.getFocus(),
                    targetDay.getEstimatedDuration(),
                    targetDay.getExercises(),
                    plan.getWeekNumber(),
                    targetDay.isRestDay()
            );
        } catch (Exception e) {
            if (e instanceof AppException) throw (AppException) e;
            log.error("Failed to parse plan content for day {}", dayName, e);
            throw new AppException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to parse workout plan");
        }
    }

    @Transactional
    public WorkoutPlanResponse completeCurrentWeek(String userId) {
        WorkoutPlan plan = workoutPlanRepository.findByUserIdAndStatus(userId, PlanStatus.READY)
                .orElseThrow(() -> new AppException(HttpStatus.NOT_FOUND, "No active workout plan found to complete"));

        plan.setStatus(PlanStatus.COMPLETED);
        plan.setCompletedAt(LocalDateTime.now());
        workoutPlanRepository.save(plan);

        String cacheKey = "workout-plan:current:" + userId;
        stringRedisTemplate.delete(cacheKey);

        WorkoutPlanResponse response = toResponse(plan);
        response.setCurrentWeek(false);
        return response;
    }

    public List<WorkoutPlanResponse> getPlanHistory(String userId) {
        List<WorkoutPlan> plans = workoutPlanRepository.findByUserIdOrderByWeekNumberDesc(userId);
        return plans.stream().map(plan -> {
            WorkoutPlanResponse response = toResponse(plan);
            response.setCurrentWeek(plan.getStatus() == PlanStatus.READY || plan.getStatus() == PlanStatus.GENERATING);
            return response;
        }).collect(Collectors.toList());
    }

    private WorkoutPlanResponse toResponse(WorkoutPlan plan) {
        WorkoutPlanResponse response = WorkoutPlanResponse.builder()
                .id(plan.getId())
                .weekNumber(plan.getWeekNumber())
                .status(plan.getStatus().name())
                .createdAt(plan.getCreatedAt())
                .completedAt(plan.getCompletedAt())
                .build();

        if (plan.getStatus() == PlanStatus.READY || plan.getStatus() == PlanStatus.COMPLETED) {
            try {
                WorkoutPlanContent content = objectMapper.readValue(plan.getContent(), WorkoutPlanContent.class);
                response.setPlanContent(content);
            } catch (Exception e) {
                log.error("Failed to parse plan content for plan id {}", plan.getId(), e);
                // Not throwing here so we can still return history even if parsing fails for one
            }
        }
        return response;
    }
}
