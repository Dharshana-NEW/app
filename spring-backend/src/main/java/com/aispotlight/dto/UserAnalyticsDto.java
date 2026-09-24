package com.aispotlight.dto;

import java.time.Instant;

public record UserAnalyticsDto(
        Long userId,
        String name,
        String email,
        String role,
        Instant createdAt,
        Instant lastLogin,
        Instant lastLogout,
        Long lastSessionSeconds,
        long totalLogins,
        long totalDurationSeconds,
        boolean online
) {}
