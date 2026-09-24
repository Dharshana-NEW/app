package com.aispotlight.dto;

import java.util.List;

public record ResourceDto(
        String id,
        String type,
        String title,
        String description,
        String category,
        List<String> tags,
        String url,
        String readTime,
        String level
) {}
