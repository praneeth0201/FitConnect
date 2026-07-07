package com.fitconnect.ai;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fitconnect.entities.FitnessGoal;
import com.fitconnect.entities.FitnessProfile;
import com.fitconnect.entities.plan.WorkoutPlan;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.util.stream.Collectors;

@Slf4j
@Component
@RequiredArgsConstructor
public class WorkoutPromptBuilder {

    private final ObjectMapper objectMapper;

    public String buildWeek1Prompt(FitnessProfile profile) {
        String workoutDays = profile.getWorkoutDays() != null ? String.join(", ", profile.getWorkoutDays()) : "Any";
        String workoutTypes = profile.getWorkoutTypes() != null ? String.join(", ", profile.getWorkoutTypes()) : "Any";
        String goal = formatGoal(profile.getFitnessGoal());

        return String.format("""
            You are a certified personal trainer with 10 years of experience
            specializing in personalized fitness programming.
            Generate a 1-week workout plan for a NEW user with this profile:

            Age: %d
            Fitness Goal: %s
            Current Fitness Level: %s
            Available Workout Days: %s
            Preferred Workout Types: %s
            Preferred Training Time: %s

            RULES:
            Only schedule workouts on their available days: %s
            All other days must be marked as rest days (isRestDay: true, exercises: [])
            Exercise difficulty must match their fitness level exactly:
            BEGINNER: 2-3 sets, 10-12 reps, longer rest (90-120s), basic compound movements
            INTERMEDIATE: 3-4 sets, 8-10 reps, moderate rest (60-90s), compound + isolation
            ADVANCED: 4-5 sets, 6-8 reps, shorter rest (45-60s), complex movements
            Since this is week 1, focus on establishing form and building habit
            Do not overwhelm — keep volume manageable
            Match exercises to their preferred workout types
            The progressionNote field should tell them exactly what to aim for next week

            Respond ONLY in this exact JSON format. No explanation. No markdown. No code blocks. Raw JSON only:
            {
              "weekNumber": 1,
              "theme": "Foundation Week",
              "summary": "2 sentence overview of what this week focuses on",
              "days": [
                {
                  "day": "Monday",
                  "isRestDay": false,
                  "focus": "Chest and Triceps",
                  "estimatedDuration": "45 minutes",
                  "exercises": [
                    {
                      "name": "Bench Press",
                      "sets": "3",
                      "reps": "8-10",
                      "restSeconds": "90",
                      "technique": "Keep shoulder blades retracted throughout the movement"
                    }
                  ]
                },
                {
                  "day": "Tuesday",
                  "isRestDay": true,
                  "focus": "Rest and Recovery",
                  "estimatedDuration": null,
                  "exercises": []
                }
              ],
              "weeklyTips": [
                "Focus on proper form over heavy weight this week",
                "Stay hydrated — drink water before, during, and after workouts",
                "Sleep 7-9 hours for optimal recovery"
              ],
              "progressionNote": "Specific advice on what to improve in week 2",
              "progressionFromLastWeek": null
            }
            """, 
            profile.getAge(), 
            goal, 
            profile.getFitnessLevel(), 
            workoutDays, 
            workoutTypes, 
            profile.getPreferredTime(),
            workoutDays);
    }

    public String buildProgressivePrompt(FitnessProfile profile, WorkoutPlan lastWeekPlan) {
        String workoutDays = profile.getWorkoutDays() != null ? String.join(", ", profile.getWorkoutDays()) : "Any";
        String workoutTypes = profile.getWorkoutTypes() != null ? String.join(", ", profile.getWorkoutTypes()) : "Any";
        String goal = formatGoal(profile.getFitnessGoal());
        Integer lastWeekNumber = lastWeekPlan.getWeekNumber();
        Integer nextWeekNumber = lastWeekNumber + 1;
        String progressionNote = extractProgressionNote(lastWeekPlan.getContent());

        return String.format("""
            You are a certified personal trainer with 10 years of experience.
            This user just COMPLETED week %d of their training program.
            They are ready for week %d.

            User Profile:
            Age: %d
            Fitness Goal: %s
            Fitness Level: %s
            Available Workout Days: %s
            Preferred Workout Types: %s

            Here is the EXACT plan they completed last week (week %d):
            %s

            The progression note from last week was:
            "%s"

            Now generate week %d applying PROGRESSIVE OVERLOAD:
            Increase reps by 1-2 on compound movements OR increase sets by 1
            Reduce rest time by 10-15 seconds on isolation exercises
            Swap 1-2 exercises per muscle group for variations to prevent adaptation
            Keep the same muscle group split and day structure
            Do NOT dramatically spike difficulty — gradual progression only
            The progressionFromLastWeek field must briefly explain what changed and why in 1 sentence

            RULES:
            Same available days as before: %s — same days are workout days, same days are rest
            Keep exercise count similar to last week (±1 exercise per day maximum)
            The theme should reflect the progression (e.g. "Strength Building", "Volume Week")

            Respond ONLY in this exact JSON format. No explanation. No markdown. Raw JSON only:
            {
              "weekNumber": %d,
              "theme": "Progressive theme name",
              "summary": "2 sentences highlighting what changed from last week",
              "days": [ ... same structure as last week ... ],
              "weeklyTips": ["tip1", "tip2", "tip3"],
              "progressionNote": "What to aim for in week %d",
              "progressionFromLastWeek": "Short, 1-sentence explanation of what changed from week %d to %d"
            }
            """,
            lastWeekNumber,
            nextWeekNumber,
            profile.getAge(),
            goal,
            profile.getFitnessLevel(),
            workoutDays,
            workoutTypes,
            lastWeekNumber,
            lastWeekPlan.getContent(),
            progressionNote,
            nextWeekNumber,
            workoutDays,
            nextWeekNumber,
            nextWeekNumber + 1,
            lastWeekNumber,
            nextWeekNumber);
    }

    private String formatGoal(FitnessGoal goal) {
        if (goal == null) return "General Fitness";
        return switch (goal) {
            case WEIGHT_LOSS -> "Weight Loss";
            case MUSCLE_GAIN -> "Muscle Gain";
            case ENDURANCE -> "Endurance Training";
            case FLEXIBILITY -> "Flexibility and Mobility";
            case GENERAL_FITNESS -> "General Fitness";
        };
    }

    private String extractProgressionNote(String contentJson) {
        if (contentJson == null || contentJson.isBlank()) return "";
        try {
            JsonNode root = objectMapper.readTree(contentJson);
            if (root.has("progressionNote") && !root.get("progressionNote").isNull()) {
                return root.get("progressionNote").asText();
            }
        } catch (Exception e) {
            log.warn("Failed to parse progression note from last week's plan", e);
        }
        return "";
    }
}
