package com.fitconnect.security;

import com.fitconnect.entities.AuthProvider;
import com.fitconnect.entities.Role;
import com.fitconnect.entities.User;
import com.fitconnect.dao.UserRepository;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.SimpleUrlAuthenticationSuccessHandler;
import org.springframework.stereotype.Component;
import org.springframework.web.util.UriComponentsBuilder;

import java.io.IOException;

@Component
@RequiredArgsConstructor
@Slf4j
public class OAuth2SuccessHandler extends SimpleUrlAuthenticationSuccessHandler {

    private static final String REDIRECT_URI = "http://localhost:5173/oauth2/callback";

    private final UserRepository userRepository;
    private final JwtUtil jwtUtil;

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request,
                                        HttpServletResponse response,
                                        Authentication authentication) throws IOException {

        OAuth2User oAuth2User = (OAuth2User) authentication.getPrincipal();

        String email     = oAuth2User.getAttribute("email");
        String name      = oAuth2User.getAttribute("name");
        String picture   = oAuth2User.getAttribute("picture");
        String sub       = oAuth2User.getAttribute("sub");   // Google's unique user ID

        User user = userRepository.findByEmail(email)
                .map(existing -> updateGoogleUser(existing, name, picture))
                .orElseGet(() -> createGoogleUser(email, name, picture, sub));

        String accessToken  = jwtUtil.generateAccessToken(user);
        String refreshToken = jwtUtil.generateRefreshToken(user);

        String targetUrl = UriComponentsBuilder.fromUriString(REDIRECT_URI)
                .queryParam("token", accessToken)
                .queryParam("refreshToken", refreshToken)
                .build()
                .toUriString();

        log.info("OAuth2 login successful for: {}", email);
        getRedirectStrategy().sendRedirect(request, response, targetUrl);
    }

    private User updateGoogleUser(User existing, String name, String picture) {
        existing.setName(name != null ? name : existing.getName());
        existing.setAvatarUrl(picture);
        return userRepository.save(existing);
    }

    private User createGoogleUser(String email, String name, String picture, String sub) {
        User newUser = User.builder()
                .email(email)
                .name(name != null ? name : email)
                .password(null)
                .provider(AuthProvider.GOOGLE)
                .providerId(sub)
                .avatarUrl(picture)
                .role(Role.USER)
                .isActive(true)
                .build();
        return userRepository.save(newUser);
    }
}
