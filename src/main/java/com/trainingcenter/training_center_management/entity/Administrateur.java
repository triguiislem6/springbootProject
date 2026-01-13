package com.trainingcenter.training_center_management.entity;

import jakarta.persistence.Entity;

@Entity
public class Administrateur extends Utilisateur {
    private String fonction;

    // Méthode pour gérer tout (stub)
    public void gererTout() {
        // À implémenter : logique pour la gestion globale
    }

    // Getters et setters
    public String getFonction() {
        return fonction;
    }

    public void setFonction(String fonction) {
        this.fonction = fonction;
    }
}
