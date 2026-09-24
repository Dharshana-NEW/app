package com.aispotlight.dto;

public record AuthResponse(
        String token,
        long expiresInMs,
        Long sessionId,
        UserDto user
) {}
