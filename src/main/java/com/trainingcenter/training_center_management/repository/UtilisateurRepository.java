package com.trainingcenter.training_center_management.repository;

import com.trainingcenter.training_center_management.entity.Utilisateur;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UtilisateurRepository extends JpaRepository<Utilisateur, Long> {
    // Ajoutez des méthodes personnalisées si nécessaire
}
