package com.trainingcenter.training_center_management.entity;

import java.time.LocalDate;
import jakarta.persistence.Entity;

@Entity
public class Formateur extends Utilisateur {
    private String specialite;
    private LocalDate dateEmbauche;

    // Méthode pour saisir une note (stub)
    public void saisirNote() {
        // À implémenter : logique pour saisir une note
    }

    // Méthode pour gérer les cours (stub)
    public void gererCours() {
        // À implémenter : logique pour gérer les cours
    }

    // Getters et setters
    public String getSpecialite() {
        return specialite;
    }

    public void setSpecialite(String specialite) {
        this.specialite = specialite;
    }

    public LocalDate getDateEmbauche() {
        return dateEmbauche;
    }

    public void setDateEmbauche(LocalDate dateEmbauche) {
        this.dateEmbauche = dateEmbauche;
    }
}
