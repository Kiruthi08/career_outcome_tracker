package com.careertracker.controller;

import com.careertracker.model.Student;
import com.careertracker.service.StudentService;
import com.careertracker.service.InsightsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/students")
@CrossOrigin(origins = "*")
public class StudentController {
    
    @Autowired
    private StudentService studentService;

    @Autowired
    private InsightsService insightsService;
    
    @GetMapping("/{email}")
    @PreAuthorize("#email == authentication.name or hasRole('ADMIN')")
    public ResponseEntity<Student> getStudent(@PathVariable String email) {
        Student student = studentService.getStudentByEmail(email);
        if (student != null) {
            return ResponseEntity.ok(student);
        }
        return ResponseEntity.notFound().build();
    }

    @GetMapping("/{email}/insights")
    @PreAuthorize("#email == authentication.name or hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> getStudentInsights(@PathVariable String email) {
        Map<String, Object> insights = insightsService.buildStudentInsights(email);
        if (insights == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(insights);
    }
    
    @PutMapping("/{email}/academic")
    @PreAuthorize("#email == authentication.name or hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> updateAcademicDetails(
            @PathVariable String email,
            @RequestBody Map<String, Object> academicData) {
        
        Map<String, Object> response = new HashMap<>();
        
        String department = (String) academicData.get("department");
        String year = (String) academicData.get("year");
        Double cgpa = null;
        if (academicData.get("cgpa") instanceof Number) {
            cgpa = ((Number) academicData.get("cgpa")).doubleValue();
        }

        Student updatedStudent = studentService.updateAcademicDetails(email, department, year, cgpa);

        if (updatedStudent != null) {
            response.put("success", true);
            response.put("message", "Academic details updated successfully");
            return ResponseEntity.ok(response);
        } else {
            response.put("success", false);
            response.put("message", "Student not found");
            return ResponseEntity.notFound().build();
        }
    }
    
    @PutMapping("/{email}/skills")
    @PreAuthorize("#email == authentication.name")
    public ResponseEntity<Map<String, Object>> updateSkills(
            @PathVariable String email,
            @RequestBody Map<String, Object> skillsData) {
        
        Map<String, Object> response = new HashMap<>();
        
        @SuppressWarnings("unchecked")
        List<String> technicalSkills = (List<String>) skillsData.get("technicalSkills");
        @SuppressWarnings("unchecked")
        List<String> certifications = (List<String>) skillsData.get("certifications");
        @SuppressWarnings("unchecked")
        List<String> projects = (List<String>) skillsData.get("projects");
        
        Student updatedStudent = studentService.submitSkillsRequest(email, technicalSkills, certifications, projects);
        
        if (updatedStudent != null) {
            response.put("success", true);
            response.put("message", "Skills submitted for admin approval");
            return ResponseEntity.ok(response);
        } else {
            response.put("success", false);
            response.put("message", "Student not found");
            return ResponseEntity.notFound().build();
        }
    }
    
    @PostMapping("/{email}/internships")
    @PreAuthorize("#email == authentication.name")
    public ResponseEntity<Map<String, Object>> addInternship(
            @PathVariable String email,
            @RequestBody Map<String, Object> internshipData) {
        
        Map<String, Object> response = new HashMap<>();
        
        String companyName = (String) internshipData.get("companyName");
        String role = (String) internshipData.get("role");
        Integer duration = null;
        if (internshipData.get("duration") instanceof Number) {
            duration = ((Number) internshipData.get("duration")).intValue();
        }
        String status = (String) internshipData.get("status");
        
        Student.Internship internship = new Student.Internship();
        internship.setCompanyName(companyName);
        internship.setRole(role);
        internship.setDuration(duration);
        internship.setStatus(status);
        
        Student student = studentService.getStudentByEmail(email);
        if (student != null) {
            if (student.getInternships() == null) {
                student.setInternships(new java.util.ArrayList<>());
            }
            Student updatedStudent = studentService.addInternship(email, internship);
            
            if (updatedStudent != null) {
                response.put("success", true);
                response.put("message", "Internship added successfully");
                return ResponseEntity.ok(response);
            }
        }
        
        response.put("success", false);
        response.put("message", "Failed to add internship");
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
    }
    
    @PutMapping("/{email}/placement")
    @PreAuthorize("#email == authentication.name")
    public ResponseEntity<Map<String, Object>> updatePlacementDetails(
            @PathVariable String email,
            @RequestBody Map<String, Object> placementData) {
        
        Map<String, Object> response = new HashMap<>();
        
        String companyName = (String) placementData.get("companyName");
        String jobRole = (String) placementData.get("jobRole");
        Double packageAmount = null;
        if (placementData.get("package") instanceof Number) {
            packageAmount = ((Number) placementData.get("package")).doubleValue();
        }
        String placementStatus = (String) placementData.get("placementStatus");
        
        Student updatedStudent = studentService.updatePlacementDetails(
            email, companyName, jobRole, packageAmount, placementStatus);
        
        if (updatedStudent != null) {
            response.put("success", true);
            response.put("message", "Placement details updated successfully");
            return ResponseEntity.ok(response);
        } else {
            response.put("success", false);
            response.put("message", "Student not found");
            return ResponseEntity.notFound().build();
        }
    }
}
