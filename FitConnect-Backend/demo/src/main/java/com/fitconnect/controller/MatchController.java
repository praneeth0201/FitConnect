package com.fitconnect.controller;

import com.fitconnect.entities.Match;
import com.fitconnect.services.MatchService;

import com.fitconnect.dto.match.MatchRespondRequest;
import com.fitconnect.dto.match.MatchResponse;
import com.fitconnect.entities.User;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/matches")
@RequiredArgsConstructor
public class MatchController {

    private final MatchService matchService;

    /**
     * GET /api/matches
     * Returns top compatible profiles for the logged-in user (Redis-cached, 1 hour TTL).
     */
    @GetMapping
    public ResponseEntity<List<MatchResponse>> getTopMatches(
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(matchService.getTopMatches(user.getId()));
    }

    /**
     * POST /api/matches/{userId}/request
     * Send a PENDING match request to another user.
     * Returns 201 Created with the new Match as a MatchResponse.
     */
    @PostMapping("/{userId}/request")
    public ResponseEntity<MatchResponse> requestMatch(
            @AuthenticationPrincipal User user,
            @PathVariable String userId) {
        Match match = matchService.requestMatch(user.getId(), userId);
        MatchResponse response = matchService.toMatchResponse(match.getId(), user.getId());
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    /**
     * PUT /api/matches/{matchId}/respond
     * Accept or reject an incoming match request.
     * Only the target user (userB) may call this endpoint.
     * Returns 200 OK with the updated Match.
     */
    @PutMapping("/{matchId}/respond")
    public ResponseEntity<MatchResponse> respondToMatch(
            @AuthenticationPrincipal User user,
            @PathVariable String matchId,
            @Valid @RequestBody MatchRespondRequest body) {
        Match updated = matchService.respondToMatch(matchId, user.getId(), body.getStatus());
        MatchResponse response = matchService.toMatchResponse(updated.getId(), user.getId());
        return ResponseEntity.ok(response);
    }

    /**
     * GET /api/matches/accepted
     * Returns all accepted fitness buddies for the logged-in user.
     */
    @GetMapping("/accepted")
    public ResponseEntity<List<MatchResponse>> getAcceptedBuddies(
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(matchService.getAcceptedBuddies(user.getId()));
    }

    /**
     * GET /api/matches/incoming
     * Returns all incoming PENDING requests where the logged-in user is the target (userB).
     */
    @GetMapping("/incoming")
    public ResponseEntity<List<MatchResponse>> getIncomingRequests(
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(matchService.getIncomingRequests(user.getId()));
    }
}
