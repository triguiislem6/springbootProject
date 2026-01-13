package com.trainingcenter.util;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

/**
 * Test utility to verify if a plain text password matches a BCrypt hash
 */
public class PasswordHashTester {

    public static void main(String[] args) {
        PasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

        // The hash from your database for islem@gmail.com
        String storedHash = "$2a$10$/TToPSq4aoOlVzFXQEkDJ.f01/bAKfHC1Pfv6zYxlM47M8swxVE9C";

        // Common passwords to test
        String[] passwordsToTest = {
                "islem",
                "islem123",
                "123456",
                "password",
                "Islem123",
                "islem@gmail.com",
                "formateur",
                "form123"
        };

        System.out.println("=== TESTING PASSWORD HASH ===");
        System.out.println("Hash: " + storedHash);
        System.out.println("\nTrying common passwords:\n");

        boolean found = false;
        for (String password : passwordsToTest) {
            boolean matches = passwordEncoder.matches(password, storedHash);
            System.out.println("Password: \"" + password + "\" -> " + (matches ? "✓ MATCH!" : "✗ No match"));
            if (matches) {
                found = true;
                System.out.println("\n*** FOUND! Use this password to login: " + password + " ***\n");
            }
        }

        if (!found) {
            System.out.println("\n❌ None of the common passwords match.");
            System.out.println("You need to remember what password you used when creating this account.");
            System.out.println("\nIMPORTANT: You should login with the PLAIN TEXT password,");
            System.out.println("NOT the hash that's stored in the database!");
        }
    }
}
