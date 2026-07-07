package com.fitconnect.entities;

import com.fitconnect.entities.User;
import com.fitconnect.utils.StringListConverter;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Entity
@Table(
    name = "fitness_profiles",
    indexes = {
        @Index(name = "idx_fp_fitness_goal", columnList = "fitness_goal"),
        @Index(name = "idx_fp_city",         columnList = "city")
    }
)
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FitnessProfile {

    @Id
    @Column(name = "id", length = 36, nullable = false, updatable = false)
    private String id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Enumerated(EnumType.STRING)
    @Column(name = "fitness_goal", length = 30)
    private FitnessGoal fitnessGoal;

    @Enumerated(EnumType.STRING)
    @Column(name = "fitness_level", length = 20)
    private FitnessLevel fitnessLevel;

    /** Stored as comma-separated string e.g. "MON,WED,FRI" */
    @Convert(converter = StringListConverter.class)
    @Column(name = "workout_days", length = 200)
    private List<String> workoutDays;

    @Enumerated(EnumType.STRING)
    @Column(name = "preferred_time", length = 20)
    private PreferredTime preferredTime;

    /** Stored as comma-separated string e.g. "GYM,RUNNING" */
    @Convert(converter = StringListConverter.class)
    @Column(name = "workout_types", length = 300)
    private List<String> workoutTypes;

    @Enumerated(EnumType.STRING)
    @Column(name = "gender", length = 20)
    private Gender gender;

    @Column(name = "city", length = 100)
    private String city;

    @Column(name = "latitude")
    private Double latitude;

    @Column(name = "longitude")
    private Double longitude;

    @Column(name = "bio", columnDefinition = "TEXT")
    private String bio;

    @Column(name = "age")
    private Integer age;

    @Column(name = "is_profile_complete", nullable = false)
    @Builder.Default
    private boolean isProfileComplete = false;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @PrePersist
    public void prePersist() {
        if (this.id == null || this.id.isBlank()) {
            this.id = UUID.randomUUID().toString();
        }
    }
}
