package com.trainingcenter.training_center_management.service;

import com.trainingcenter.training_center_management.entity.SessionPedagogique;
import com.trainingcenter.training_center_management.repository.SessionPedagogiqueRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class SessionPedagogiqueService {
    @Autowired
    private SessionPedagogiqueRepository sessionPedagogiqueRepository;

    public List<SessionPedagogique> getAllSessions() {
        return sessionPedagogiqueRepository.findAll();
    }

    public Optional<SessionPedagogique> getSessionById(Long id) {
        return sessionPedagogiqueRepository.findById(id);
    }

    public SessionPedagogique saveSession(SessionPedagogique session) {
        return sessionPedagogiqueRepository.save(session);
    }

    public void deleteSession(Long id) {
        sessionPedagogiqueRepository.deleteById(id);
    }
}
