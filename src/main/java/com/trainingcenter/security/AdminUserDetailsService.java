package com.trainingcenter.security;

import com.trainingcenter.training_center_management.entity.Administrateur;
import com.trainingcenter.training_center_management.repository.AdministrateurRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.Collections;

@Service
public class AdminUserDetailsService implements UserDetailsService {

    @Autowired
    private AdministrateurRepository administrateurRepository;

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        Administrateur admin = administrateurRepository.findByEmail(username);
        if (admin == null) {
            throw new UsernameNotFoundException("Administrateur not found with email: " + username);
        }

        GrantedAuthority authority = new SimpleGrantedAuthority("ROLE_ADMINISTRATEUR");
        return new User(admin.getEmail(), admin.getMotPasse(), Collections.singletonList(authority));
    }
}
