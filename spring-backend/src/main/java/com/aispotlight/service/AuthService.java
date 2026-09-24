package com.aispotlight.service;

import com.aispotlight.dto.*;
import com.aispotlight.model.LoginLog;
import com.aispotlight.model.Role;
import com.aispotlight.model.User;
import com.aispotlight.repository.LoginLogRepository;
import com.aispotlight.repository.UserRepository;
import com.aispotlight.security.JwtService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final LoginLogRepository loginLogRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(UserRepository userRepository, LoginLogRepository loginLogRepository,
                       PasswordEncoder passwordEncoder, JwtService jwtService) {
        this.userRepository = userRepository;
        this.loginLogRepository = loginLogRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    public AuthResponse register(RegisterRequest req, HttpServletRequest http) {
        String email = req.email().trim().toLowerCase();
        if (userRepository.existsByEmail(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "An account with this email already exists");
        }
        User user = new User();
        user.setName(req.name().trim());
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(req.password()));
        user.setRole(Role.USER);
        user.setCreatedAt(Instant.now());
        user = userRepository.save(user);

        LoginLog session = openSession(user, http);
        String token = jwtService.generateToken(user);
        return new AuthResponse(token, jwtService.getExpirationMs(), session.getId(), UserDto.from(user));
    }

    public AuthResponse login(LoginRequest req, HttpServletRequest http) {
        String email = req.email().trim().toLowerCase();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password"));
        if (!passwordEncoder.matches(req.password(), user.getPasswordHash())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password");
        }
        LoginLog session = openSession(user, http);
        String token = jwtService.generateToken(user);
        return new AuthResponse(token, jwtService.getExpirationMs(), session.getId(), UserDto.from(user));
    }

    public void logout(Long userId) {
        loginLogRepository.findFirstByUserIdAndLogoutTimeIsNullOrderByLoginTimeDesc(userId)
                .ifPresent(log -> {
                    Instant now = Instant.now();
                    log.setLogoutTime(now);
                    long secs = Math.max(0, now.getEpochSecond() - log.getLoginTime().getEpochSecond());
                    log.setDurationSeconds(secs);
                    loginLogRepository.save(log);
                });
    }

    private LoginLog openSession(User user, HttpServletRequest http) {
        LoginLog log = new LoginLog();
        log.setUserId(user.getId());
        log.setUserEmail(user.getEmail());
        log.setLoginTime(Instant.now());
        log.setDeviceInfo(truncate(http.getHeader("User-Agent"), 512));
        log.setIpAddress(clientIp(http));
        return loginLogRepository.save(log);
    }

    private String clientIp(HttpServletRequest request) {
        String xff = request.getHeader("X-Forwarded-For");
        if (xff != null && !xff.isBlank()) return xff.split(",")[0].trim();
        return request.getRemoteAddr();
    }

    private String truncate(String s, int max) {
        if (s == null) return null;
        return s.length() > max ? s.substring(0, max) : s;
    }
}
