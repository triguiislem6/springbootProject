package com.trainingcenter.training_center_management.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.trainingcenter.training_center_management.entity.Student;
import com.trainingcenter.training_center_management.exception.ResourceNotFoundException;
import com.trainingcenter.training_center_management.repository.StudentRepository;

import jakarta.transaction.Transactional;

@Service
@Transactional
public class StudentService {
    private final StudentRepository studentRepository;
    public StudentService(StudentRepository studentRepository) {
        this.studentRepository = studentRepository;
    }

    public List<Student> findAll(){
        return studentRepository.findAll();
    }

    public Student findById(Long id) {
        return studentRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Student not found with id " + id));
    }
       public Student create(Student student) {
        studentRepository.findByEmail(student.getEmail()).ifPresent(s -> {
            throw new IllegalArgumentException("Email already in use");
        });
        return studentRepository.save(student);
    }
        public Student update(Long id, Student updated) {
        Student s = findById(id);
        s.setFirstname(updated.getFirstname());
        s.setLastname(updated.getLastname());
        s.setEmail(updated.getEmail());
        return studentRepository.save(s);
    }

     public void delete(Long id) {
        studentRepository.deleteById(id);
    }
    
}
