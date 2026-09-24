package com.aispotlight.dto;

import com.aispotlight.model.User;

import java.time.Instant;

public record UserDto(
        Long id,
        String name,
        String email,
        String role,
        Instant createdAt
) {
    public static UserDto from(User u) {
        return new UserDto(u.getId(), u.getName(), u.getEmail(), u.getRole().name(), u.getCreatedAt());
    }
}
