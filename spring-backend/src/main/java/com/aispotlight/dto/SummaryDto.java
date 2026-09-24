package com.aispotlight.dto;

public record SummaryDto(
        long totalUsers,
        long activeUsers24h,
        long totalLogins,
        long avgSessionSeconds
) {}
