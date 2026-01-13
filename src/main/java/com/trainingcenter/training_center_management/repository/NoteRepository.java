package com.trainingcenter.training_center_management.repository;

import com.trainingcenter.training_center_management.entity.Note;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface NoteRepository extends JpaRepository<Note, Long> {
    // Find notes for students enrolled in formateur's sessions
    @Query("SELECT n FROM Note n WHERE n.inscription.session.formateur.id = :formateurId")
    List<Note> findByFormateurId(@Param("formateurId") Long formateurId);

    // Find notes for a specific student
    @Query("SELECT n FROM Note n WHERE n.inscription.etudiant.id = :etudiantId")
    List<Note> findByEtudiantId(@Param("etudiantId") Long etudiantId);
}
