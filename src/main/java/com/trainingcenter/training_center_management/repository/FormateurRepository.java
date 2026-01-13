package com.trainingcenter.training_center_management.repository;

import com.trainingcenter.training_center_management.entity.Formateur;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface FormateurRepository extends JpaRepository<Formateur, Long> {
    Optional<Formateur> findByEmail(String email);
}
