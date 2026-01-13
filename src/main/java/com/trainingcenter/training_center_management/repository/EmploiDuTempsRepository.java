package com.trainingcenter.training_center_management.repository;

import com.trainingcenter.training_center_management.entity.EmploiDuTemps;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EmploiDuTempsRepository extends JpaRepository<EmploiDuTemps, Long> {
    // Ajoutez des méthodes personnalisées si nécessaire
}
