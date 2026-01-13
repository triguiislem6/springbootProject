package com.trainingcenter.training_center_management.repository;

import com.trainingcenter.training_center_management.entity.Seance;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SeanceRepository extends JpaRepository<Seance, Long> {
    // Ajoutez des méthodes personnalisées si nécessaire
}
