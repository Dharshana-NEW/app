package com.aispotlight.service;

import com.aispotlight.dto.SummaryDto;
import com.aispotlight.dto.TimePoint;
import com.aispotlight.dto.UserAnalyticsDto;
import com.aispotlight.model.LoginLog;
import com.aispotlight.model.User;
import com.aispotlight.repository.LoginLogRepository;
import com.aispotlight.repository.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.sql.Date;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;

@Service
public class AnalyticsService {

    private final UserRepository userRepository;
    private final LoginLogRepository loginLogRepository;

    public AnalyticsService(UserRepository userRepository, LoginLogRepository loginLogRepository) {
        this.userRepository = userRepository;
        this.loginLogRepository = loginLogRepository;
    }

    public Page<UserAnalyticsDto> userAnalytics(String search, Pageable pageable) {
        Page<User> users = (search == null || search.isBlank())
                ? userRepository.findAll(pageable)
                : userRepository.search(search.trim(), pageable);
        return users.map(this::toAnalytics);
    }

    private UserAnalyticsDto toAnalytics(User u) {
        LoginLog last = loginLogRepository.findFirstByUserIdOrderByLoginTimeDesc(u.getId()).orElse(null);
        long totalLogins = loginLogRepository.countByUserId(u.getId());
        long totalDuration = loginLogRepository.totalDurationForUser(u.getId());
        Instant lastLogin = last != null ? last.getLoginTime() : null;
        Instant lastLogout = last != null ? last.getLogoutTime() : null;
        Long lastSession = last != null ? last.getDurationSeconds() : null;
        boolean online = last != null && last.getLogoutTime() == null
                && last.getLoginTime().isAfter(Instant.now().minus(30, ChronoUnit.MINUTES));
        return new UserAnalyticsDto(
                u.getId(), u.getName(), u.getEmail(), u.getRole().name(), u.getCreatedAt(),
                lastLogin, lastLogout, lastSession, totalLogins, totalDuration, online
        );
    }

    public SummaryDto summary() {
        long totalUsers = userRepository.count();
        long totalLogins = loginLogRepository.count();
        long active24h = loginLogRepository.activeUsersSince(Instant.now().minus(24, ChronoUnit.HOURS));
        Double avg = loginLogRepository.averageSessionSeconds();
        long avgSeconds = avg == null ? 0 : Math.round(avg);
        return new SummaryDto(totalUsers, active24h, totalLogins, avgSeconds);
    }

    public List<TimePoint> dailyActiveUsers(int days) {
        Instant since = Instant.now().minus(days, ChronoUnit.DAYS);
        return mapPoints(loginLogRepository.dailyActiveUsers(since));
    }

    public List<TimePoint> sessionDurationTrend(int days) {
        Instant since = Instant.now().minus(days, ChronoUnit.DAYS);
        List<Object[]> rows = loginLogRepository.sessionDurationTrend(since);
        List<TimePoint> out = new ArrayList<>();
        for (Object[] r : rows) {
            String date = dateStr(r[0]);
            double minutes = r[1] == null ? 0 : ((Number) r[1]).doubleValue() / 60.0;
            out.add(new TimePoint(date, Math.round(minutes * 10.0) / 10.0));
        }
        return out;
    }

    private List<TimePoint> mapPoints(List<Object[]> rows) {
        List<TimePoint> out = new ArrayList<>();
        for (Object[] r : rows) {
            out.add(new TimePoint(dateStr(r[0]), r[1] == null ? 0 : ((Number) r[1]).doubleValue()));
        }
        return out;
    }

    private String dateStr(Object o) {
        if (o == null) return "";
        if (o instanceof Date d) return d.toString();
        return o.toString();
    }
}
