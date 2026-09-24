package com.aispotlight.controller;

import com.aispotlight.dto.ResourceDto;
import com.aispotlight.service.ResourceService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class PublicController {

    private final ResourceService resourceService;

    public PublicController(ResourceService resourceService) {
        this.resourceService = resourceService;
    }

    @GetMapping("/")
    public Map<String, String> root() {
        return Map.of("message", "AI Spotlight API is running", "status", "ok");
    }

    @GetMapping("/health")
    public Map<String, Object> health() {
        return Map.of("status", "UP", "time", Instant.now().toString());
    }

    // Public preview of a few resources (used by landing page)
    @GetMapping("/resources/preview")
    public ResponseEntity<List<ResourceDto>> preview() {
        return ResponseEntity.ok(resourceService.all().subList(0, 3));
    }
}
