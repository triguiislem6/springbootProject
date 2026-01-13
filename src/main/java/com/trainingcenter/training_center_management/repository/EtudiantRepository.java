package com.trainingcenter.training_center_management.repository;

import com.trainingcenter.training_center_management.entity.Etudiant;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface EtudiantRepository extends JpaRepository<Etudiant, Long> {
    Etudiant findByEmail(String email);

    // Find students enrolled in sessions taught by a specific formateur
    @Query("SELECT DISTINCT i.etudiant FROM Inscription i WHERE i.session.formateur.id = :formateurId")
    List<Etudiant> findByFormateurId(@Param("formateurId") Long formateurId);
}
