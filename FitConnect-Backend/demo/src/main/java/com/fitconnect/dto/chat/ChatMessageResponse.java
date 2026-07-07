package com.fitconnect.dto.chat;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ChatMessageResponse {

    private String id;
    private String matchId;
    private String senderId;
    private String senderName;
    private String content;
    private boolean isRead;
    private LocalDateTime sentAt;
    /** True when the viewing user is the sender of this message. */
    private boolean isMine;
}
