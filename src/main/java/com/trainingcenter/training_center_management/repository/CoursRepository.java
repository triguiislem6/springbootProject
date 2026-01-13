package com.trainingcenter.training_center_management.repository;

import com.trainingcenter.training_center_management.entity.Cours;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CoursRepository extends JpaRepository<Cours, Long> {
    // Ajoutez des méthodes personnalisées si nécessaire
}
