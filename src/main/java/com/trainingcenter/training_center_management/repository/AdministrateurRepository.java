package com.trainingcenter.training_center_management.repository;

import com.trainingcenter.training_center_management.entity.Administrateur;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AdministrateurRepository extends JpaRepository<Administrateur, Long> {
    Administrateur findByEmail(String email);
}
