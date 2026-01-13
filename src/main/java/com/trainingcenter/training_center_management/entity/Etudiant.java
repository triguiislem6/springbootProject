package com.trainingcenter.training_center_management.entity;

import java.time.LocalDate;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.Entity;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToMany;
import java.util.List;

@Entity
public class Etudiant extends Utilisateur {
    @OneToMany(mappedBy = "etudiant")
    @JsonIgnore // Don't serialize inscriptions in API responses (causes N+1 queries)
    private List<Inscription> inscriptions;

    @ManyToOne
    @JoinColumn(name = "groupe_id")
    private Groupe groupe;

    @ManyToOne
    @JoinColumn(name = "specialite_id")
    private Specialite specialite;

    private String matricule;
    private LocalDate dateInscription;
    private LocalDate dateNaissance;

    // Méthode pour consulter les cours (stub)
    public void consulterCours() {
        // À implémenter : logique pour consulter les cours
    }

    // Méthode pour calculer la moyenne (stub)
    public double getMoyenne() {
        // À implémenter : logique pour calculer la moyenne
        return 0.0;
    }

    // Getters et setters
    public String getMatricule() {
        return matricule;
    }

    public void setMatricule(String matricule) {
        this.matricule = matricule;
    }

    public LocalDate getDateInscription() {
        return dateInscription;
    }

    public void setDateInscription(LocalDate dateInscription) {
        this.dateInscription = dateInscription;
    }

    public List<Inscription> getInscriptions() {
        return inscriptions;
    }

    public void setInscriptions(List<Inscription> inscriptions) {
        this.inscriptions = inscriptions;
    }

    public LocalDate getDateNaissance() {
        return dateNaissance;
    }

    public void setDateNaissance(LocalDate dateNaissance) {
        this.dateNaissance = dateNaissance;
    }

    public Groupe getGroupe() {
        return groupe;
    }

    public void setGroupe(Groupe groupe) {
        this.groupe = groupe;
    }

    public Specialite getSpecialite() {
        return specialite;
    }

    public void setSpecialite(Specialite specialite) {
        this.specialite = specialite;
    }
}
