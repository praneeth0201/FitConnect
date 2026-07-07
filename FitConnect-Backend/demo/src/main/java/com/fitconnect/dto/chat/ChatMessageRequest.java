package com.fitconnect.dto.chat;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class ChatMessageRequest {

    @NotBlank
    private String matchId;

    @NotBlank
    @Size(max = 2000)
    private String content;
}
