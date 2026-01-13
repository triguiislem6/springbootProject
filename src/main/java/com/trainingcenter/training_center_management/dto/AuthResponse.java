package com.trainingcenter.training_center_management.dto;

import com.trainingcenter.training_center_management.enums.Role;

public class AuthResponse {
    private Long userId;
    private String email;
    private String nom;
    private String prenom;
    private Role role;
    private String token;

    public AuthResponse() {
    }

    public AuthResponse(Long userId, String email, String nom, String prenom, Role role, String token) {
        this.userId = userId;
        this.email = email;
        this.nom = nom;
        this.prenom = prenom;
        this.role = role;
        this.token = token;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getNom() {
        return nom;
    }

    public void setNom(String nom) {
        this.nom = nom;
    }

    public String getPrenom() {
        return prenom;
    }

    public void setPrenom(String prenom) {
        this.prenom = prenom;
    }

    public Role getRole() {
        return role;
    }

    public void setRole(Role role) {
        this.role = role;
    }

    public String getToken() {
        return token;
    }

    public void setToken(String token) {
        this.token = token;
    }
}
