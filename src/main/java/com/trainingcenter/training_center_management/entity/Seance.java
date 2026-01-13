package com.trainingcenter.training_center_management.entity;

import java.time.LocalDate;
import java.time.LocalTime;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;

@Entity
public class Seance {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private LocalDate date;
    private LocalTime heureDebut;
    private LocalTime heureFin;
    private String salle;

    @ManyToOne
    @JoinColumn(name = "session_id")
    @JsonIgnoreProperties({ "inscriptions", "seances" })
    private SessionPedagogique session;

    @ManyToOne
    @JoinColumn(name = "emploi_du_temps_id")
    @JsonIgnoreProperties({ "seances" })
    private EmploiDuTemps emploiDuTemps;

    // Méthode pour vérifier la disponibilité (stub)
    public boolean verifierDisponibilite() {
        // À implémenter : logique de vérification
        return true;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public java.time.LocalDate getDate() {
        return date;
    }

    public void setDate(java.time.LocalDate date) {
        this.date = date;
    }

    public java.time.LocalTime getHeureDebut() {
        return heureDebut;
    }

    public void setHeureDebut(java.time.LocalTime heureDebut) {
        this.heureDebut = heureDebut;
    }

    public java.time.LocalTime getHeureFin() {
        return heureFin;
    }

    public void setHeureFin(java.time.LocalTime heureFin) {
        this.heureFin = heureFin;
    }

    public String getSalle() {
        return salle;
    }

    public void setSalle(String salle) {
        this.salle = salle;
    }

    public SessionPedagogique getSession() {
        return session;
    }

    public void setSession(SessionPedagogique session) {
        this.session = session;
    }

    public EmploiDuTemps getEmploiDuTemps() {
        return emploiDuTemps;
    }

    public void setEmploiDuTemps(EmploiDuTemps emploiDuTemps) {
        this.emploiDuTemps = emploiDuTemps;
    }
}
