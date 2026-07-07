package com.fitconnect.chat;

import com.fitconnect.dao.MatchRepository;
import com.fitconnect.dao.UserRepository;
import com.fitconnect.dto.chat.ChatMessageRequest;
import com.fitconnect.dto.chat.ChatMessageResponse;
import com.fitconnect.dto.chat.TypingEvent;
import com.fitconnect.entities.Match;
import com.fitconnect.entities.MatchStatus;
import com.fitconnect.entities.User;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

import java.security.Principal;
import java.util.Optional;

@Controller
@RequiredArgsConstructor
@Slf4j
public class ChatWebSocketController {

    private final ChatMessageRepository chatMessageRepository;
    private final MatchRepository matchRepository;
    private final SimpMessagingTemplate simpMessagingTemplate;
    private final UserRepository userRepository;

    // ─── Send Message ─────────────────────────────────────────────────────────

    @MessageMapping("/chat.send")
    public void sendMessage(@Payload ChatMessageRequest request, Principal principal) {
        try {
            String senderId = principal.getName();
            String matchId  = request.getMatchId();

            // ── Validate match exists ────────────────────────────────────────
            Optional<Match> matchOpt = matchRepository.findById(matchId);
            if (matchOpt.isEmpty()) {
                log.warn("sendMessage: match not found [matchId={}]", matchId);
                return;
            }
            Match match = matchOpt.get();

            // ── Validate sender is a participant ─────────────────────────────
            boolean isParticipant = match.getUserA().getId().equals(senderId)
                    || match.getUserB().getId().equals(senderId);
            if (!isParticipant) {
                log.warn("sendMessage: unauthorized chat attempt [senderId={}, matchId={}]", senderId, matchId);
                return;
            }

            // ── Validate match is ACCEPTED ───────────────────────────────────
            if (match.getStatus() != MatchStatus.ACCEPTED) {
                log.warn("sendMessage: match is not ACCEPTED [matchId={}, status={}]", matchId, match.getStatus());
                return;
            }

            // ── Persist message ──────────────────────────────────────────────
            User sender = userRepository.findById(senderId)
                    .orElseThrow(() -> new IllegalStateException("Sender not found: " + senderId));

            ChatMessage saved = chatMessageRepository.save(
                    ChatMessage.builder()
                            .matchId(matchId)
                            .senderId(senderId)
                            .content(request.getContent())
                            .build()
            );

            // ── Build and broadcast response ─────────────────────────────────
            ChatMessageResponse response = ChatMessageResponse.builder()
                    .id(saved.getId())
                    .matchId(saved.getMatchId())
                    .senderId(saved.getSenderId())
                    .senderName(sender.getName())
                    .content(saved.getContent())
                    .isRead(saved.isRead())
                    .sentAt(saved.getSentAt())
                    // isMine is resolved client-side by comparing senderId to the viewer's own userId
                    .isMine(false)
                    .build();

            simpMessagingTemplate.convertAndSend("/topic/match/" + matchId, response);

        } catch (Exception ex) {
            log.error("sendMessage: unexpected error — {}", ex.getMessage(), ex);
        }
    }

    // ─── Typing Indicator ────────────────────────────────────────────────────

    @MessageMapping("/chat.typing")
    public void handleTyping(@Payload TypingEvent event, Principal principal) {
        try {
            // Prevent spoofing: only the authenticated user may broadcast their own typing events
            if (!principal.getName().equals(event.getUserId())) {
                log.warn("handleTyping: userId mismatch [principal={}, event.userId={}]",
                        principal.getName(), event.getUserId());
                return;
            }
            simpMessagingTemplate.convertAndSend(
                    "/topic/match/" + event.getMatchId() + "/typing", event);

        } catch (Exception ex) {
            log.error("handleTyping: unexpected error — {}", ex.getMessage(), ex);
        }
    }
}
