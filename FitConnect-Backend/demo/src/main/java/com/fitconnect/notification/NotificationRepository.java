package com.fitconnect.notification;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

/**
 * Spring Data JPA repository for {@link Notification} entities.
 */
public interface NotificationRepository extends JpaRepository<Notification, String> {

    /**
     * Returns all unread notifications for a user, newest first.
     * Used by {@code getUnreadNotifications()} in the service layer.
     */
    List<Notification> findByUserIdAndIsReadFalseOrderByCreatedAtDesc(String userId);

    /**
     * Returns all notifications for a user (read + unread), newest first.
     */
    List<Notification> findByUserIdOrderByCreatedAtDesc(String userId);

    /**
     * Returns the count of unread notifications for a user.
     */
    long countByUserIdAndIsReadFalse(String userId);

    /**
     * Bulk-marks all unread notifications for a user as read.
     * Requires {@code @Modifying} and an active {@code @Transactional} context
     * (provided by the service class annotation).
     */
    @Modifying
    @Query("UPDATE Notification n SET n.isRead = true WHERE n.userId = :userId AND n.isRead = false")
    void markAllAsReadByUserId(@Param("userId") String userId);
}
