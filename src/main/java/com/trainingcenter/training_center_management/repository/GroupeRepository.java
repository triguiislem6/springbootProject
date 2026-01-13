package com.trainingcenter.training_center_management.repository;

import com.trainingcenter.training_center_management.entity.Groupe;
import org.springframework.data.jpa.repository.JpaRepository;

public interface GroupeRepository extends JpaRepository<Groupe, Long> {
    // Ajoutez des méthodes personnalisées si nécessaire
}
