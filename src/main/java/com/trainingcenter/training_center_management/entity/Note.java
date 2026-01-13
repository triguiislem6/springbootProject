package com.trainingcenter.training_center_management.entity;

import java.time.LocalDate;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.ManyToOne;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;

@Entity
public class Note {
    @ManyToOne
    @JsonIgnoreProperties({ "notes" })
    private Inscription inscription;
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private double valeur;
    private String type;
    private LocalDate dateEvaluation;

    // Méthode pour modifier la note (stub)
    public void modifier(double nouvelleValeur) {
        this.valeur = nouvelleValeur;
    }

    // Méthode pour valider la note (stub)
    public void valider() {
        // À implémenter : logique de validation
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public double getValeur() {
        return valeur;
    }

    public void setValeur(double valeur) {
        this.valeur = valeur;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public java.time.LocalDate getDateEvaluation() {
        return dateEvaluation;
    }

    public void setDateEvaluation(java.time.LocalDate dateEvaluation) {
        this.dateEvaluation = dateEvaluation;
    }

    public Inscription getInscription() {
        return inscription;
    }

    public void setInscription(Inscription inscription) {
        this.inscription = inscription;
    }
}
