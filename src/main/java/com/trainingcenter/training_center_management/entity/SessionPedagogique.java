package com.trainingcenter.training_center_management.entity;

import java.time.LocalDate;
import java.util.List;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.Entity;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;

@Entity
public class SessionPedagogique {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JsonIgnoreProperties({ "sessions" })
    private Cours cours;

    @ManyToOne
    @JoinColumn(name = "formateur_id")
    @JsonIgnoreProperties({ "motPasse" })
    private Formateur formateur;

    @OneToMany(mappedBy = "session")
    @JsonIgnore // Don't serialize inscriptions collection (prevents N+1 queries)
    private List<Inscription> inscriptions;

    @OneToMany(mappedBy = "session")
    @JsonIgnore // Don't serialize seances collection (prevents N+1 queries)
    private List<Seance> seances;

    private String libelle;
    private LocalDate dateDebut;
    private LocalDate dateFin;
    private Integer capaciteMax;
    private String statut;

    // Méthode pour activer la session (stub)
    public void activer() {
        // À implémenter : logique d'activation
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getLibelle() {
        return libelle;
    }

    public void setLibelle(String libelle) {
        this.libelle = libelle;
    }

    public java.time.LocalDate getDateDebut() {
        return dateDebut;
    }

    public void setDateDebut(java.time.LocalDate dateDebut) {
        this.dateDebut = dateDebut;
    }

    public java.time.LocalDate getDateFin() {
        return dateFin;
    }

    public void setDateFin(java.time.LocalDate dateFin) {
        this.dateFin = dateFin;
    }

    public Cours getCours() {
        return cours;
    }

    public void setCours(Cours cours) {
        this.cours = cours;
    }

    public Formateur getFormateur() {
        return formateur;
    }

    public void setFormateur(Formateur formateur) {
        this.formateur = formateur;
    }

    public Integer getCapaciteMax() {
        return capaciteMax;
    }

    public void setCapaciteMax(Integer capaciteMax) {
        this.capaciteMax = capaciteMax;
    }

    public String getStatut() {
        return statut;
    }

    public void setStatut(String statut) {
        this.statut = statut;
    }

    public List<Inscription> getInscriptions() {
        return inscriptions;
    }

    public void setInscriptions(List<Inscription> inscriptions) {
        this.inscriptions = inscriptions;
    }

    public List<Seance> getSeances() {
        return seances;
    }

    public void setSeances(List<Seance> seances) {
        this.seances = seances;
    }
}
