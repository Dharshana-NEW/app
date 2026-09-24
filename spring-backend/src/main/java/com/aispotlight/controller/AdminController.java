package com.aispotlight.controller;

import com.aispotlight.dto.SummaryDto;
import com.aispotlight.dto.TimePoint;
import com.aispotlight.dto.UserAnalyticsDto;
import com.aispotlight.model.LoginLog;
import com.aispotlight.repository.LoginLogRepository;
import com.aispotlight.service.AnalyticsService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final AnalyticsService analyticsService;
    private final LoginLogRepository loginLogRepository;

    public AdminController(AnalyticsService analyticsService, LoginLogRepository loginLogRepository) {
        this.analyticsService = analyticsService;
        this.loginLogRepository = loginLogRepository;
    }

    @GetMapping("/analytics/users")
    public ResponseEntity<Page<UserAnalyticsDto>> users(
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String order) {
        Sort.Direction dir = "asc".equalsIgnoreCase(order) ? Sort.Direction.ASC : Sort.Direction.DESC;
        String sortField = switch (sortBy) {
            case "name", "email", "role", "createdAt" -> sortBy;
            default -> "createdAt";
        };
        PageRequest pageable = PageRequest.of(Math.max(0, page), Math.min(100, Math.max(1, size)),
                Sort.by(dir, sortField));
        return ResponseEntity.ok(analyticsService.userAnalytics(search, pageable));
    }

    @GetMapping("/analytics/summary")
    public ResponseEntity<SummaryDto> summary() {
        return ResponseEntity.ok(analyticsService.summary());
    }

    @GetMapping("/analytics/dau")
    public ResponseEntity<List<TimePoint>> dau(@RequestParam(defaultValue = "14") int days) {
        return ResponseEntity.ok(analyticsService.dailyActiveUsers(days));
    }

    @GetMapping("/analytics/session-trend")
    public ResponseEntity<List<TimePoint>> sessionTrend(@RequestParam(defaultValue = "14") int days) {
        return ResponseEntity.ok(analyticsService.sessionDurationTrend(days));
    }

    @GetMapping("/logs")
    public ResponseEntity<Page<LoginLog>> logs(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        PageRequest pageable = PageRequest.of(Math.max(0, page), Math.min(100, Math.max(1, size)),
                Sort.by(Sort.Direction.DESC, "loginTime"));
        return ResponseEntity.ok(loginLogRepository.findAll(pageable));
    }
}
