package com.fitconnect.dao;

import com.fitconnect.entities.Match;
import com.fitconnect.entities.MatchStatus;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MatchRepository extends JpaRepository<Match, String> {

    @Query("SELECT m FROM Match m WHERE (m.userA.id = :userAId OR m.userB.id = :userBId) AND m.status = :status")
    List<Match> findAllByUserAIdOrUserBIdAndStatus(
            @Param("userAId") String userAId,
            @Param("userBId") String userBId,
            @Param("status") MatchStatus status);

    Optional<Match> findByUserAIdAndUserBId(String userAId, String userBId);

    List<Match> findByUserBIdAndStatus(String userBId, MatchStatus status);

    /**
     * Returns all PENDING match requests where {@code userId} is a participant
     * but is NOT the one who initiated the request (i.e. they are the receiver).
     * This is correct regardless of which lexicographic slot (userA / userB)
     * the receiver was assigned to.
     */
    @Query("SELECT m FROM Match m " +
           "WHERE (m.userA.id = :userId OR m.userB.id = :userId) " +
           "AND m.initiatedBy.id <> :userId " +
           "AND m.status = 'PENDING'")
    List<Match> findIncomingRequestsForUser(@Param("userId") String userId);

    @Query("SELECT m FROM Match m WHERE m.userA.id = :userAId OR m.userB.id = :userBId")
    List<Match> findAllByUserAIdOrUserBId(
            @Param("userAId") String userAId,
            @Param("userBId") String userBId);

    boolean existsByUserAIdAndUserBId(String userAId, String userBId);
}
