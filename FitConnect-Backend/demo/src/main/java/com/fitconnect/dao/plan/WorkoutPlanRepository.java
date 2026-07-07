package com.fitconnect.dao.plan;

import com.fitconnect.entities.plan.PlanStatus;
import com.fitconnect.entities.plan.WorkoutPlan;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface WorkoutPlanRepository extends JpaRepository<WorkoutPlan, String> {

    List<WorkoutPlan> findByUserIdOrderByWeekNumberDesc(String userId);

    Optional<WorkoutPlan> findByUserIdAndStatus(String userId, PlanStatus status);

    Optional<WorkoutPlan> findTopByUserIdAndStatusOrderByWeekNumberDesc(String userId, PlanStatus status);

    Optional<WorkoutPlan> findByUserIdAndWeekNumber(String userId, Integer weekNumber);

    boolean existsByUserIdAndStatus(String userId, PlanStatus status);
}
