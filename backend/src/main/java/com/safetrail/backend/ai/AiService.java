package com.safetrail.backend.ai;

import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.beans.factory.annotation.Value;

import java.util.HashMap;
import java.util.Map;

@Service
public class AiService {

    @Value("${ai.service.url:http://localhost:5000/analyze}")
    private String aiUrl;
    private final RestTemplate restTemplate = new RestTemplate();

    public Map<String, Object> analyze(String lastUpdated) {
        Map<String, String> request = new HashMap<>();
        request.put("lastUpdated", lastUpdated);

        return restTemplate.postForObject(aiUrl, request, Map.class);
    }
}