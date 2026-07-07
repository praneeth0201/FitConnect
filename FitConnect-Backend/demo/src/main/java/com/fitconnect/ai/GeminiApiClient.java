package com.fitconnect.ai;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fitconnect.exception.AppException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

import java.util.Collections;
import java.util.HashMap;
import java.util.Map;

@Slf4j
@Component
@RequiredArgsConstructor
public class GeminiApiClient {

    @Value("${gemini.api.key}")
    private String apiKey;

    @Value("${gemini.api.url}")
    private String apiUrl;

    @Value("${gemini.api.model}")
    private String model;

    @Value("${gemini.api.max-tokens}")
    private int maxTokens;

    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;

    public String generateContent(String prompt) {
        try {
            log.info("Sending request to Gemini API. Prompt length: {}", prompt.length());

            HttpHeaders headers = new HttpHeaders();
            headers.set("Content-Type", "application/json");

            Map<String, Object> requestBody = new HashMap<>();
            
            Map<String, Object> part = new HashMap<>();
            part.put("text", prompt);
            
            Map<String, Object> content = new HashMap<>();
            content.put("parts", Collections.singletonList(part));
            
            requestBody.put("contents", Collections.singletonList(content));
            
            Map<String, Object> generationConfig = new HashMap<>();
            generationConfig.put("maxOutputTokens", maxTokens);
            generationConfig.put("responseMimeType", "application/json");
            requestBody.put("generationConfig", generationConfig);

            HttpEntity<Map<String, Object>> request = new HttpEntity<>(requestBody, headers);

            String fullUrl = String.format("%s/%s:generateContent?key=%s", apiUrl, model, apiKey);

            String responseStr = restTemplate.postForObject(fullUrl, request, String.class);
            
            if (responseStr == null) {
                throw new RuntimeException("Received null response from Gemini API");
            }

            JsonNode rootNode = objectMapper.readTree(responseStr);
            JsonNode candidatesArray = rootNode.path("candidates");
            
            if (candidatesArray.isArray() && !candidatesArray.isEmpty()) {
                String textResponse = candidatesArray.get(0)
                        .path("content")
                        .path("parts")
                        .get(0)
                        .path("text")
                        .asText();
                log.info("Received response from Gemini API. Response length: {}", textResponse.length());
                return textResponse;
            } else {
                throw new RuntimeException("Unexpected response format from Gemini API");
            }
        } catch (Exception e) {
            log.error("Error communicating with Gemini API: ", e);
            throw new AppException(HttpStatus.SERVICE_UNAVAILABLE, "AI service is temporarily unavailable. Please try again.");
        }
    }
}
