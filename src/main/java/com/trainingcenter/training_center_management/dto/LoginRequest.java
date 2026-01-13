package com.trainingcenter.training_center_management.dto;

public class LoginRequest {
    private String email;
    private String motPasse;

    public LoginRequest() {
    }

    public LoginRequest(String email, String motPasse) {
        this.email = email;
        this.motPasse = motPasse;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getMotPasse() {
        return motPasse;
    }

    public void setMotPasse(String motPasse) {
        this.motPasse = motPasse;
    }
}
