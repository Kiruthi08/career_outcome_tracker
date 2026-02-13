package com.careertracker.controller;

import com.careertracker.model.Student;
import com.careertracker.service.StudentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.SecureRandom;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "*")
public class AdminController {
    
    @Autowired
    private StudentService studentService;

    private static final String PASSWORD_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
    private static final SecureRandom RANDOM = new SecureRandom();
    
    @GetMapping("/students")
    public ResponseEntity<List<Student>> getAllStudents() {
        List<Student> students = studentService.getAllStudents();
        return ResponseEntity.ok(students);
    }

    @PostMapping("/students")
    public ResponseEntity<Map<String, Object>> createStudent(@RequestBody Map<String, Object> body) {
        String email = (String) body.get("email");
        String name = (String) body.get("name");
        String department = (String) body.get("department");
        String year = (String) body.get("year");
        Double cgpa = null;
        if (body.get("cgpa") instanceof Number) {
            cgpa = ((Number) body.get("cgpa")).doubleValue();
        }
        String password = (String) body.get("password");
        if (password == null || password.isBlank()) {
            password = generateRandomPassword(8);
        }

        Map<String, Object> response = new HashMap<>();
        Student created = studentService.createStudentWithRawPassword(email, name, department, year, cgpa, password);
        if (created == null) {
            response.put("success", false);
            response.put("message", "Student with this email already exists");
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }

        response.put("success", true);
        response.put("message", "Student created successfully");
        response.put("email", email);
        response.put("generatedPassword", password);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/skills/pending")
    public ResponseEntity<List<Student>> getPendingSkillsRequests() {
        return ResponseEntity.ok(studentService.getStudentsWithPendingSkills());
    }
    
    @PutMapping("/students/{email}/academic")
    public ResponseEntity<Map<String, Object>> updateStudentAcademic(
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
            response.put("message", "Academic record updated successfully");
            return ResponseEntity.ok(response);
        } else {
            response.put("success", false);
            response.put("message", "Student not found");
            return ResponseEntity.notFound().build();
        }
    }
    
    @PutMapping("/students/{email}/internships/{index}/verify")
    public ResponseEntity<Map<String, Object>> verifyInternship(
            @PathVariable String email,
            @PathVariable int index) {
        
        Map<String, Object> response = new HashMap<>();
        
        Student updatedStudent = studentService.verifyInternship(email, index);
        
        if (updatedStudent != null) {
            response.put("success", true);
            response.put("message", "Internship verified successfully");
            return ResponseEntity.ok(response);
        } else {
            response.put("success", false);
            response.put("message", "Failed to verify internship");
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }
    }

    @PutMapping("/students/{email}/skills/approve")
    public ResponseEntity<Map<String, Object>> approveSkills(@PathVariable String email) {
        Map<String, Object> response = new HashMap<>();
        Student updated = studentService.approveSkillsRequest(email);
        if (updated != null) {
            response.put("success", true);
            response.put("message", "Skills approved successfully");
            return ResponseEntity.ok(response);
        }
        response.put("success", false);
        response.put("message", "No pending skills request found for this student");
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
    }

    @PutMapping("/students/{email}/skills/reject")
    public ResponseEntity<Map<String, Object>> rejectSkills(
            @PathVariable String email,
            @RequestBody(required = false) Map<String, Object> body) {
        String reason = null;
        if (body != null && body.get("reason") != null) {
            reason = String.valueOf(body.get("reason"));
        }

        Map<String, Object> response = new HashMap<>();
        Student updated = studentService.rejectSkillsRequest(email, reason);
        if (updated != null) {
            response.put("success", true);
            response.put("message", "Skills rejected");
            return ResponseEntity.ok(response);
        }
        response.put("success", false);
        response.put("message", "No pending skills request found for this student");
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
    }
    
    @PutMapping("/students/{email}/placement/verify")
    public ResponseEntity<Map<String, Object>> verifyPlacement(@PathVariable String email) {
        Map<String, Object> response = new HashMap<>();
        
        Student updatedStudent = studentService.verifyPlacement(email);
        
        if (updatedStudent != null) {
            response.put("success", true);
            response.put("message", "Placement verified successfully");
            return ResponseEntity.ok(response);
        } else {
            response.put("success", false);
            response.put("message", "Failed to verify placement");
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }
    }

    @PutMapping("/students/{email}/password")
    public ResponseEntity<Map<String, Object>> resetStudentPassword(
            @PathVariable String email,
            @RequestBody Map<String, Object> body) {
        String newPassword = (String) body.get("password");
        Map<String, Object> response = new HashMap<>();
        if (newPassword == null || newPassword.isBlank()) {
            response.put("success", false);
            response.put("message", "New password is required");
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }
        boolean ok = studentService.resetPassword(email, newPassword);
        if (!ok) {
            response.put("success", false);
            response.put("message", "Student not found");
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
        }
        response.put("success", true);
        response.put("message", "Password reset successfully");
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/report")
    public ResponseEntity<Map<String, Object>> generateReport() {
        Map<String, Object> report = new HashMap<>();
        List<Student> students = studentService.getAllStudents();
        
        int totalStudents = students.size();
        int placedStudents = 0;
        int totalInternships = 0;
        double avgCgpa = 0.0;
        int studentsWithCgpa = 0;

        Map<String, Integer> departmentCounts = new HashMap<>();
        Map<String, Integer> departmentPlacedCounts = new HashMap<>();
        
        for (Student student : students) {
            if (student.getPlacementDetails() != null && 
                "Selected".equalsIgnoreCase(student.getPlacementDetails().getPlacementStatus())) {
                placedStudents++;
                String dept = student.getDepartment() != null ? student.getDepartment() : "UNKNOWN";
                departmentPlacedCounts.put(dept, departmentPlacedCounts.getOrDefault(dept, 0) + 1);
            }
            
            if (student.getInternships() != null) {
                totalInternships += student.getInternships().size();
            }
            
            if (student.getCgpa() != null) {
                avgCgpa += student.getCgpa();
                studentsWithCgpa++;
            }

            String dept = student.getDepartment() != null ? student.getDepartment() : "UNKNOWN";
            departmentCounts.put(dept, departmentCounts.getOrDefault(dept, 0) + 1);
        }
        
        if (studentsWithCgpa > 0) {
            avgCgpa = avgCgpa / studentsWithCgpa;
        }
        
        report.put("totalStudents", totalStudents);
        report.put("placedStudents", placedStudents);
        report.put("placementRate", totalStudents > 0 ? (placedStudents * 100.0 / totalStudents) : 0);
        report.put("totalInternships", totalInternships);
        report.put("averageCgpa", avgCgpa);
        report.put("students", students);

        // Department-wise distribution
        report.put("departmentCounts", departmentCounts);

        // Department-wise placement percentage
        Map<String, Double> departmentPlacementPercentages = new HashMap<>();
        for (Map.Entry<String, Integer> entry : departmentCounts.entrySet()) {
            String dept = entry.getKey();
            int deptTotal = entry.getValue();
            int deptPlaced = departmentPlacedCounts.getOrDefault(dept, 0);
            double percentage = deptTotal > 0 ? (deptPlaced * 100.0 / deptTotal) : 0.0;
            departmentPlacementPercentages.put(dept, percentage);
        }
        report.put("departmentPlacementPercentages", departmentPlacementPercentages);
        
        return ResponseEntity.ok(report);
    }

    private String generateRandomPassword(int length) {
        StringBuilder sb = new StringBuilder(length);
        for (int i = 0; i < length; i++) {
            int idx = RANDOM.nextInt(PASSWORD_CHARS.length());
            sb.append(PASSWORD_CHARS.charAt(idx));
        }
        return sb.toString();
    }
}
