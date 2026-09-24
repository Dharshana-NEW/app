package com.aispotlight.config;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.annotation.Order;
import org.springframework.lang.NonNull;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

/**
 * Lightweight in-memory sliding-window rate limiter per client IP.
 * For multi-instance production, replace with a Redis-backed limiter (see README).
 */
@Component
@Order(1)
public class RateLimitFilter extends OncePerRequestFilter {

    private final int capacity;
    private final long windowMs;
    private final ConcurrentHashMap<String, Window> buckets = new ConcurrentHashMap<>();

    public RateLimitFilter(@Value("${app.ratelimit.capacity}") int capacity,
                           @Value("${app.ratelimit.window-seconds}") long windowSeconds) {
        this.capacity = capacity;
        this.windowMs = windowSeconds * 1000L;
    }

    private static class Window {
        volatile long start;
        final AtomicInteger count = new AtomicInteger(0);
        Window(long start) { this.start = start; }
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        String path = request.getRequestURI();
        // don't throttle health/monitoring probes
        return path.startsWith("/api/actuator");
    }

    @Override
    protected void doFilterInternal(@NonNull HttpServletRequest request,
                                    @NonNull HttpServletResponse response,
                                    @NonNull FilterChain filterChain) throws ServletException, IOException {
        String ip = clientIp(request);
        long now = System.currentTimeMillis();
        Window w = buckets.computeIfAbsent(ip, k -> new Window(now));
        synchronized (w) {
            if (now - w.start >= windowMs) {
                w.start = now;
                w.count.set(0);
            }
            int current = w.count.incrementAndGet();
            long resetIn = Math.max(0, (w.start + windowMs - now) / 1000);
            response.setHeader("X-RateLimit-Limit", String.valueOf(capacity));
            response.setHeader("X-RateLimit-Remaining", String.valueOf(Math.max(0, capacity - current)));
            response.setHeader("X-RateLimit-Reset", String.valueOf(resetIn));
            if (current > capacity) {
                response.setStatus(429);
                response.setContentType("application/json");
                response.getWriter().write("{\"error\":\"Too many requests. Please slow down.\"}");
                return;
            }
        }
        filterChain.doFilter(request, response);
    }

    private String clientIp(HttpServletRequest request) {
        String xff = request.getHeader("X-Forwarded-For");
        if (xff != null && !xff.isBlank()) {
            return xff.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }
}
