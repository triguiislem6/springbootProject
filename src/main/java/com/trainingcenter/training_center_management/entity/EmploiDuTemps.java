package com.trainingcenter.training_center_management.entity;

import java.util.List;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;

@Entity
public class EmploiDuTemps {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToMany(mappedBy = "emploiDuTemps")
    @JsonIgnore // Don't serialize seances collection to avoid recursion
    private List<Seance> seances;

    // Méthode pour afficher l'emploi du temps (stub)
    public void afficher() {
        // À implémenter : logique d'affichage
    }

    // Méthode pour vérifier les conflits (stub)
    public boolean verifierConflit() {
        // À implémenter : logique de vérification de conflit
        return false;
    }

    // Getters et setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public List<Seance> getSeances() {
        return seances;
    }

    public void setSeances(List<Seance> seances) {
        this.seances = seances;
    }
}
