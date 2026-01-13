package com.trainingcenter.training_center_management.service;

import com.trainingcenter.training_center_management.entity.EmploiDuTemps;
import com.trainingcenter.training_center_management.repository.EmploiDuTempsRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class EmploiDuTempsService {
    @Autowired
    private EmploiDuTempsRepository emploiDuTempsRepository;

    public List<EmploiDuTemps> getAllEmploisDuTemps() {
        return emploiDuTempsRepository.findAll();
    }

    public Optional<EmploiDuTemps> getEmploiDuTempsById(Long id) {
        return emploiDuTempsRepository.findById(id);
    }

    public EmploiDuTemps saveEmploiDuTemps(EmploiDuTemps emploiDuTemps) {
        return emploiDuTempsRepository.save(emploiDuTemps);
    }

    public void deleteEmploiDuTemps(Long id) {
        emploiDuTempsRepository.deleteById(id);
    }
}
