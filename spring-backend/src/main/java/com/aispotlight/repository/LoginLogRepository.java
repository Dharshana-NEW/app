package com.aispotlight.repository;

import com.aispotlight.model.LoginLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

public interface LoginLogRepository extends JpaRepository<LoginLog, Long> {

    Optional<LoginLog> findFirstByUserIdOrderByLoginTimeDesc(Long userId);

    // Latest open session (no logout recorded yet) for a user
    Optional<LoginLog> findFirstByUserIdAndLogoutTimeIsNullOrderByLoginTimeDesc(Long userId);

    long countByUserId(Long userId);

    List<LoginLog> findTop50ByUserIdOrderByLoginTimeDesc(Long userId);

    @Query("select coalesce(sum(l.durationSeconds), 0) from LoginLog l where l.userId = :uid")
    long totalDurationForUser(@Param("uid") Long uid);

    @Query("select coalesce(avg(l.durationSeconds), 0) from LoginLog l where l.durationSeconds is not null")
    Double averageSessionSeconds();

    @Query(value = "select DATE(login_time) as d, count(distinct user_id) as c " +
            "from login_logs where login_time >= :since group by DATE(login_time) order by d", nativeQuery = true)
    List<Object[]> dailyActiveUsers(@Param("since") Instant since);

    @Query(value = "select DATE(login_time) as d, coalesce(avg(duration_seconds),0) as avgd " +
            "from login_logs where duration_seconds is not null and login_time >= :since " +
            "group by DATE(login_time) order by d", nativeQuery = true)
    List<Object[]> sessionDurationTrend(@Param("since") Instant since);

    @Query("select count(distinct l.userId) from LoginLog l where l.loginTime >= :since")
    long activeUsersSince(@Param("since") Instant since);
}
