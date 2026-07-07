package com.fitconnect.dao;

import com.fitconnect.entities.FitnessGoal;
import com.fitconnect.entities.FitnessLevel;
import com.fitconnect.entities.FitnessProfile;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface FitnessProfileRepository extends JpaRepository<FitnessProfile, String> {

    Optional<FitnessProfile> findByUserId(String userId);

    List<FitnessProfile> findByFitnessGoalAndCity(FitnessGoal goal, String city);

    List<FitnessProfile> findByFitnessLevelAndCity(FitnessLevel level, String city);

    List<FitnessProfile> findByCity(String city);

    boolean existsByUserId(String userId);

    List<FitnessProfile> findByIsProfileCompleteTrue();
}
