package com.fitconnect.dto.plan;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class Exercise {
    private String name;
    private String sets;
    private String reps;
    private String restSeconds;
    private String technique;
}
