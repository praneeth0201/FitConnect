package com.fitconnect.dto.match;

import com.fitconnect.entities.MatchStatus;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class MatchRespondRequest {

    @NotNull(message = "Status must not be null")
    private MatchStatus status;
}
