package com.aispotlight;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cache.annotation.EnableCaching;

@SpringBootApplication
@EnableCaching
public class AiSpotlightApplication {
    public static void main(String[] args) {
        SpringApplication.run(AiSpotlightApplication.class, args);
    }
}
