package com.trainingcenter.training_center_management.repository;

import com.trainingcenter.training_center_management.entity.Specialite;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SpecialiteRepository extends JpaRepository<Specialite, Long> {
    // Ajoutez des méthodes personnalisées si nécessaire
}
