package com.trainingcenter.training_center_management.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.Entity;
import jakarta.persistence.OneToMany;
import java.util.List;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;

@Entity
public class Cours {
    @OneToMany(mappedBy = "cours")
    @JsonIgnore // Don't serialize sessions collection (prevents N+1 queries)
    private List<SessionPedagogique> sessions;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String code;
    private String titre;
    private String description;
    private int credits;
    private int capaciteMax;
    private Integer duree;
    private String niveau;
    private Double tarif;

    // Méthode pour vérifier les places disponibles (stub)
    public boolean verifierPlacesDisponibles() {
        // À implémenter : logique pour vérifier les places
        return true;
    }

    // Méthode pour calculer le taux de réussite (stub)
    public double calculerTauxReussite() {
        // À implémenter : logique pour calculer le taux
        return 0.0;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getCode() {
        return code;
    }

    public void setCode(String code) {
        this.code = code;
    }

    public String getTitre() {
        return titre;
    }

    public void setTitre(String titre) {
        this.titre = titre;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public int getCredits() {
        return credits;
    }

    public void setCredits(int credits) {
        this.credits = credits;
    }

    public int getCapaciteMax() {
        return capaciteMax;
    }

    public void setCapaciteMax(int capaciteMax) {
        this.capaciteMax = capaciteMax;
    }

    public List<SessionPedagogique> getSessions() {
        return sessions;
    }

    public void setSessions(List<SessionPedagogique> sessions) {
        this.sessions = sessions;
    }

    public Integer getDuree() {
        return duree;
    }

    public void setDuree(Integer duree) {
        this.duree = duree;
    }

    public String getNiveau() {
        return niveau;
    }

    public void setNiveau(String niveau) {
        this.niveau = niveau;
    }

    public Double getTarif() {
        return tarif;
    }

    public void setTarif(Double tarif) {
        this.tarif = tarif;
    }
}
