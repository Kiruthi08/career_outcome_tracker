package com.careertracker.service;

import com.careertracker.model.Admin;
import com.careertracker.model.Student;
import com.careertracker.repository.AdminRepository;
import com.careertracker.repository.StudentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.Collections;
import java.util.Optional;

@Service
public class CustomUserDetailsService implements UserDetailsService {

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private AdminRepository adminRepository;

    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        // Try finding student first
        Optional<Student> student = studentRepository.findByEmail(email);
        if (student.isPresent()) {
            return new User(student.get().getEmail(), 
                    student.get().getPassword(), 
                    Collections.singletonList(new SimpleGrantedAuthority("ROLE_STUDENT")));
        }

        // Try finding admin
        Optional<Admin> admin = adminRepository.findByEmail(email);
        if (admin.isPresent()) {
            return new User(admin.get().getEmail(), 
                    admin.get().getPassword(), 
                    Collections.singletonList(new SimpleGrantedAuthority("ROLE_ADMIN")));
        }

        throw new UsernameNotFoundException("User not found with email: " + email);
    }
}
