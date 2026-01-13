package com.trainingcenter.util;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

/**
 * Utility class to generate BCrypt password hashes for database seeding
 * Run this class to generate hashed passwords for test users
 */
public class PasswordHashGenerator {

    public static void main(String[] args) {
        PasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

        System.out.println("=== BCRYPT PASSWORD HASH GENERATOR ===\n");

        // Admin password
        String adminPassword = "admin123";
        String adminHash = passwordEncoder.encode(adminPassword);
        System.out.println("Admin Password: " + adminPassword);
        System.out.println("BCrypt Hash: " + adminHash);
        System.out.println();

        // Formateur password
        String formateurPassword = "form123";
        String formateurHash = passwordEncoder.encode(formateurPassword);
        System.out.println("Formateur Password: " + formateurPassword);
        System.out.println("BCrypt Hash: " + formateurHash);
        System.out.println();

        // Etudiant password
        String etudiantPassword = "etud123";
        String etudiantHash = passwordEncoder.encode(etudiantPassword);
        System.out.println("Etudiant Password: " + etudiantPassword);
        System.out.println("BCrypt Hash: " + etudiantHash);
        System.out.println();

        // Verify the hashes work
        System.out.println("=== VERIFICATION ===");
        System.out.println("Admin password matches: " + passwordEncoder.matches(adminPassword, adminHash));
        System.out.println("Formateur password matches: " + passwordEncoder.matches(formateurPassword, formateurHash));
        System.out.println("Etudiant password matches: " + passwordEncoder.matches(etudiantPassword, etudiantHash));
    }
}
