package com.trainingcenter.training_center_management.repository;

import com.trainingcenter.training_center_management.entity.Inscription;
import org.springframework.data.jpa.repository.JpaRepository;

public interface InscriptionRepository extends JpaRepository<Inscription, Long> {
    // Ajoutez des méthodes personnalisées si nécessaire
}
