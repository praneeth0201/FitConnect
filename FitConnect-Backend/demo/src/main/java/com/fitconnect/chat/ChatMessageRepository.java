package com.fitconnect.chat;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ChatMessageRepository extends JpaRepository<ChatMessage, String> {

    /** All messages for a match in chronological order — used for full history load. */
    List<ChatMessage> findByMatchIdOrderBySentAtAsc(String matchId);

    /**
     * Paginated history, most-recent first.
     * Example: {@code PageRequest.of(0, 20)} returns the last 20 messages.
     */
    List<ChatMessage> findByMatchIdOrderBySentAtDesc(String matchId, Pageable pageable);

    /**
     * Marks all unread messages in a match as read,
     * excluding messages sent by the current user (they are already "theirs").
     */
    @Modifying
    @Query("UPDATE ChatMessage m SET m.isRead = true " +
           "WHERE m.matchId = :matchId AND m.senderId != :userId AND m.isRead = false")
    void markAsRead(@Param("matchId") String matchId, @Param("userId") String userId);

    /**
     * Counts unread messages sent by the OTHER participant in a match chat.
     */
    long countByMatchIdAndSenderIdNotAndIsReadFalse(String matchId, String senderId);
}
