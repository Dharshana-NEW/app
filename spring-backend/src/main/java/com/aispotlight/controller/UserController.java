package com.aispotlight.controller;

import com.aispotlight.dto.ResourceDto;
import com.aispotlight.dto.UserDto;
import com.aispotlight.model.LoginLog;
import com.aispotlight.model.User;
import com.aispotlight.repository.LoginLogRepository;
import com.aispotlight.repository.UserRepository;
import com.aispotlight.security.AuthPrincipal;
import com.aispotlight.service.ResourceService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/user")
public class UserController {

    private final UserRepository userRepository;
    private final LoginLogRepository loginLogRepository;
    private final ResourceService resourceService;

    public UserController(UserRepository userRepository, LoginLogRepository loginLogRepository,
                          ResourceService resourceService) {
        this.userRepository = userRepository;
        this.loginLogRepository = loginLogRepository;
        this.resourceService = resourceService;
    }

    @GetMapping("/profile")
    public ResponseEntity<Map<String, Object>> profile(@AuthenticationPrincipal AuthPrincipal principal) {
        User user = userRepository.findById(principal.getUserId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        long totalLogins = loginLogRepository.countByUserId(user.getId());
        long totalDuration = loginLogRepository.totalDurationForUser(user.getId());
        LoginLog last = loginLogRepository.findFirstByUserIdOrderByLoginTimeDesc(user.getId()).orElse(null);
        List<LoginLog> history = loginLogRepository.findTop50ByUserIdOrderByLoginTimeDesc(user.getId());

        return ResponseEntity.ok(Map.of(
                "user", UserDto.from(user),
                "stats", Map.of(
                        "totalLogins", totalLogins,
                        "totalDurationSeconds", totalDuration,
                        "lastLogin", last != null ? last.getLoginTime() : null
                ),
                "history", history
        ));
    }

    @GetMapping("/resources")
    public ResponseEntity<List<ResourceDto>> resources() {
        return ResponseEntity.ok(resourceService.all());
    }
}
