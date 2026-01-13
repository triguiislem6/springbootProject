package com.trainingcenter.training_center_management.entity;

import java.time.LocalDate;

import java.util.List;
import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.OneToMany;

import jakarta.persistence.Entity;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;

@Entity
public class Inscription {
    @ManyToOne
    @JsonIgnoreProperties({ "inscriptions", "groupe", "specialite", "motPasse" })
    private Etudiant etudiant;

    @ManyToOne
    @JsonIgnoreProperties({ "inscriptions", "cours", "formateur" })
    private SessionPedagogique session;

    @OneToMany(mappedBy = "inscription")
    @JsonIgnore // Don't serialize notes collection (prevents N+1 queries)
    private List<Note> notes;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private LocalDate dateInscription;
    private String statut;

    // Méthode pour valider l'inscription (stub)
    public void valider() {
        // À implémenter : logique de validation
    }

    // Méthode pour annuler l'inscription (stub)
    public void annuler() {
        // À implémenter : logique d'annulation
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public java.time.LocalDate getDateInscription() {
        return dateInscription;
    }

    public void setDateInscription(java.time.LocalDate dateInscription) {
        this.dateInscription = dateInscription;
    }

    public String getStatut() {
        return statut;
    }

    public void setStatut(String statut) {
        this.statut = statut;
    }

    public Etudiant getEtudiant() {
        return etudiant;
    }

    public void setEtudiant(Etudiant etudiant) {
        this.etudiant = etudiant;
    }

    public SessionPedagogique getSession() {
        return session;
    }

    public void setSession(SessionPedagogique session) {
        this.session = session;
    }

    // Helper methods to access related entities
    public Cours getCours() {
        return session != null ? session.getCours() : null;
    }

    public Formateur getFormateur() {
        return session != null ? session.getFormateur() : null;
    }

    public List<Note> getNotes() {
        return notes;
    }

    public void setNotes(List<Note> notes) {
        this.notes = notes;
    }
}
