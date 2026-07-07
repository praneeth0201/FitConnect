package com.fitconnect.chat;

import com.fitconnect.dao.MatchRepository;
import com.fitconnect.dto.chat.ChatMessageResponse;
import com.fitconnect.entities.Match;
import com.fitconnect.entities.MatchStatus;
import com.fitconnect.entities.User;
import com.fitconnect.exception.AppException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/chat")
@RequiredArgsConstructor
@Slf4j
public class ChatHistoryController {

    private final ChatMessageRepository chatMessageRepository;
    private final MatchRepository matchRepository;

    // ─── GET /api/chat/{matchId}/history ─────────────────────────────────────

    @GetMapping("/{matchId}/history")
    @Transactional
    public ResponseEntity<List<ChatMessageResponse>> getHistory(
            @PathVariable String matchId,
            @AuthenticationPrincipal User user) {

        Match match = validateMatchAccess(matchId, user.getId());

        List<ChatMessageResponse> messages = chatMessageRepository
                .findByMatchIdOrderBySentAtAsc(matchId)
                .stream()
                .map(msg -> toResponse(msg, user.getId()))
                .collect(Collectors.toList());

        // Mark the other participant's messages as read
        chatMessageRepository.markAsRead(matchId, user.getId());

        return ResponseEntity.ok(messages);
    }

    // ─── GET /api/chat/{matchId}/unread-count ────────────────────────────────

    @GetMapping("/{matchId}/unread-count")
    public ResponseEntity<Map<String, Long>> getUnreadCount(
            @PathVariable String matchId,
            @AuthenticationPrincipal User user) {

        validateMatchAccess(matchId, user.getId());

        long count = chatMessageRepository
                .countByMatchIdAndSenderIdNotAndIsReadFalse(matchId, user.getId());

        return ResponseEntity.ok(Map.of("count", count));
    }

    // ─── Private helpers ─────────────────────────────────────────────────────

    /**
     * Validates that the given userId is an ACCEPTED participant of the match.
     *
     * @throws AppException 404 if the match does not exist
     * @throws AppException 403 if userId is not a participant or the match is not ACCEPTED
     */
    private Match validateMatchAccess(String matchId, String userId) {
        Match match = matchRepository.findById(matchId)
                .orElseThrow(() -> new AppException(HttpStatus.NOT_FOUND,
                        "Match not found: " + matchId));

        boolean isParticipant = match.getUserA().getId().equals(userId)
                || match.getUserB().getId().equals(userId);
        if (!isParticipant) {
            throw new AppException(HttpStatus.FORBIDDEN,
                    "You are not a participant of match: " + matchId);
        }

        if (match.getStatus() != MatchStatus.ACCEPTED) {
            throw new AppException(HttpStatus.FORBIDDEN,
                    "Chat is only available for accepted matches");
        }

        return match;
    }

    private ChatMessageResponse toResponse(ChatMessage msg, String viewerId) {
        return ChatMessageResponse.builder()
                .id(msg.getId())
                .matchId(msg.getMatchId())
                .senderId(msg.getSenderId())
                // senderName is not stored on the message; resolve via the match relation
                // if you need it here, add a UserRepository injection and cache lookups.
                // For history, clients can resolve names from the match participants list.
                .senderName(null)
                .content(msg.getContent())
                .isRead(msg.isRead())
                .sentAt(msg.getSentAt())
                .isMine(msg.getSenderId().equals(viewerId))
                .build();
    }
}
