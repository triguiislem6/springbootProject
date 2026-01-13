package com.trainingcenter.training_center_management.repository;

import com.trainingcenter.training_center_management.entity.SessionPedagogique;
import com.trainingcenter.training_center_management.entity.Formateur;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface SessionPedagogiqueRepository extends JpaRepository<SessionPedagogique, Long> {
    // Find sessions by formateur for role-based filtering
    List<SessionPedagogique> findByFormateur(Formateur formateur);

    List<SessionPedagogique> findByFormateurId(Long formateurId);
}
