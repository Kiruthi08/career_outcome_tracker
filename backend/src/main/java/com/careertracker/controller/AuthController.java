package com.careertracker.controller;

import com.careertracker.model.Admin;
import com.careertracker.model.Student;
import com.careertracker.repository.AdminRepository;
import com.careertracker.repository.StudentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;
import org.springframework.security.crypto.password.PasswordEncoder;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {
    
    @Autowired
    private StudentRepository studentRepository;
    
    @Autowired
    private AdminRepository adminRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;
    
    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> login(@RequestBody Map<String, String> loginRequest) {
        String email = loginRequest.get("email");
        String password = loginRequest.get("password");
        String role = loginRequest.get("role");
        
        Map<String, Object> response = new HashMap<>();
        
        if (role == null || role.isEmpty()) {
            response.put("success", false);
            response.put("message", "Role is required");
            return ResponseEntity.badRequest().body(response);
        }
        
        if ("student".equalsIgnoreCase(role)) {
            Optional<Student> studentOpt = studentRepository.findByEmail(email);
            if (studentOpt.isPresent() && passwordEncoder.matches(password, studentOpt.get().getPassword())) {
                response.put("success", true);
                response.put("message", "Login successful");
                response.put("email", email);
                response.put("role", "student");
                return ResponseEntity.ok(response);
            } else {
                response.put("success", false);
                response.put("message", "Invalid email or password");
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(response);
            }
        } else if ("admin".equalsIgnoreCase(role)) {
            Optional<Admin> adminOpt = adminRepository.findByEmail(email);
            if (adminOpt.isPresent() && passwordEncoder.matches(password, adminOpt.get().getPassword())) {
                response.put("success", true);
                response.put("message", "Login successful");
                response.put("email", email);
                response.put("role", "admin");
                return ResponseEntity.ok(response);
            } else {
                response.put("success", false);
                response.put("message", "Invalid email or password");
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(response);
            }
        } else {
            response.put("success", false);
            response.put("message", "Invalid role");
            return ResponseEntity.badRequest().body(response);
        }
    }
    
    @PostMapping("/register")
    public ResponseEntity<Map<String, Object>> register(@RequestBody Map<String, String> registerRequest) {
        String email = registerRequest.get("email");
        String password = registerRequest.get("password");
        String name = registerRequest.get("name");
        String role = registerRequest.get("role");
        
        Map<String, Object> response = new HashMap<>();
        
        if ("student".equalsIgnoreCase(role)) {
            if (studentRepository.existsByEmail(email)) {
                response.put("success", false);
                response.put("message", "Email already exists");
                return ResponseEntity.badRequest().body(response);
            }
            
            Student student = new Student();
            student.setEmail(email);
            student.setPassword(passwordEncoder.encode(password));
            student.setName(name != null ? name : email);
            studentRepository.save(student);
            
            response.put("success", true);
            response.put("message", "Student registered successfully");
            return ResponseEntity.ok(response);
        } else {
            response.put("success", false);
            response.put("message", "Registration only available for students");
            return ResponseEntity.badRequest().body(response);
        }
    }
}
