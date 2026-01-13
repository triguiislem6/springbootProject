package com.trainingcenter.config;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import javax.sql.DataSource;
import java.sql.Connection;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Configuration
public class DatabaseConfig {
    private static final Logger log = LoggerFactory.getLogger(DatabaseConfig.class);

    @Bean
    CommandLineRunner testConnection(DataSource dataSource) {
        return args -> {
            log.info("▶️ Test de connexion PostgreSQL bean en exécution...");
            try (Connection connection = dataSource.getConnection()) {
                log.info("✅ Connexion PostgreSQL réussie!");
                log.info("📊 Database: {}", connection.getCatalog());
                log.info("🔗 URL: {}", connection.getMetaData().getURL());
            } catch (Exception e) {
                log.error("❌ Erreur de connexion: {}", e.getMessage());
            }
        };
    }
}