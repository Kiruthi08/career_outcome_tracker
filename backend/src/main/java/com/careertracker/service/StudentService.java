package com.careertracker.service;

import com.careertracker.model.Student;
import com.careertracker.repository.StudentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class StudentService {
    
    @Autowired
    private StudentRepository studentRepository;
    
    @Autowired
    private PasswordEncoder passwordEncoder;
    
    public Student getStudentByEmail(String email) {
        return studentRepository.findByEmail(email).orElse(null);
    }
    
    public Student createStudent(Student student) {
        return studentRepository.save(student);
    }
    
    public Student updateStudent(Student student) {
        return studentRepository.save(student);
    }
    
    public List<Student> getAllStudents() {
        return studentRepository.findAll();
    }
    
    public boolean studentExists(String email) {
        return studentRepository.existsByEmail(email);
    }
    
    public Student updateAcademicDetails(String email, String department, String year, Double cgpa) {
        Optional<Student> studentOpt = studentRepository.findByEmail(email);
        if (studentOpt.isPresent()) {
            Student student = studentOpt.get();
            student.setDepartment(department);
            student.setYear(year);
            student.setCgpa(cgpa);
            return studentRepository.save(student);
        }
        return null;
    }
    
    // Student submits skills for admin approval (does NOT directly update approved skills)
    public Student submitSkillsRequest(String email, List<String> technicalSkills,
                                       List<String> certifications, List<String> projects) {
        Optional<Student> studentOpt = studentRepository.findByEmail(email);
        if (studentOpt.isPresent()) {
            Student student = studentOpt.get();
            Student.Skills skills = new Student.Skills();
            skills.setTechnicalSkills(technicalSkills);
            skills.setCertifications(certifications);
            skills.setProjects(projects);
            Student.SkillsRequest req = new Student.SkillsRequest();
            req.setSkills(skills);
            req.setStatus(Student.SkillsRequest.Status.PENDING);
            req.setSubmittedAt(Instant.now());
            req.setReviewedAt(null);
            req.setRejectionReason(null);
            student.setSkillsRequest(req);
            return studentRepository.save(student);
        }
        return null;
    }

    public List<Student> getStudentsWithPendingSkills() {
        List<Student> all = studentRepository.findAll();
        List<Student> pending = new ArrayList<>();
        for (Student s : all) {
            if (s.getSkillsRequest() != null && s.getSkillsRequest().getStatus() == Student.SkillsRequest.Status.PENDING) {
                pending.add(s);
            }
        }
        return pending;
    }

    public Student approveSkillsRequest(String email) {
        Optional<Student> studentOpt = studentRepository.findByEmail(email);
        if (studentOpt.isPresent()) {
            Student student = studentOpt.get();
            if (student.getSkillsRequest() == null || student.getSkillsRequest().getStatus() != Student.SkillsRequest.Status.PENDING) {
                return null;
            }
            // Move submitted skills to approved skills
            student.setSkills(student.getSkillsRequest().getSkills());
            student.getSkillsRequest().setStatus(Student.SkillsRequest.Status.APPROVED);
            student.getSkillsRequest().setReviewedAt(Instant.now());
            student.getSkillsRequest().setRejectionReason(null);
            // Clear request after approval? Keep it for audit; we'll keep but dashboard uses approved skills.
            return studentRepository.save(student);
        }
        return null;
    }

    public Student rejectSkillsRequest(String email, String reason) {
        Optional<Student> studentOpt = studentRepository.findByEmail(email);
        if (studentOpt.isPresent()) {
            Student student = studentOpt.get();
            if (student.getSkillsRequest() == null || student.getSkillsRequest().getStatus() != Student.SkillsRequest.Status.PENDING) {
                return null;
            }
            student.getSkillsRequest().setStatus(Student.SkillsRequest.Status.REJECTED);
            student.getSkillsRequest().setReviewedAt(Instant.now());
            student.getSkillsRequest().setRejectionReason(reason != null ? reason : "Rejected by admin");
            return studentRepository.save(student);
        }
        return null;
    }
    
    public Student addInternship(String email, Student.Internship internship) {
        Optional<Student> studentOpt = studentRepository.findByEmail(email);
        if (studentOpt.isPresent()) {
            Student student = studentOpt.get();
            List<Student.Internship> internships = student.getInternships();
            internships.add(internship);
            student.setInternships(internships);
            return studentRepository.save(student);
        }
        return null;
    }
    
    public Student updatePlacementDetails(String email, String companyName, String jobRole, 
                                         Double packageAmount, String placementStatus) {
        Optional<Student> studentOpt = studentRepository.findByEmail(email);
        if (studentOpt.isPresent()) {
            Student student = studentOpt.get();
            Student.PlacementDetails placementDetails = new Student.PlacementDetails();
            placementDetails.setCompanyName(companyName);
            placementDetails.setJobRole(jobRole);
            placementDetails.setPackage(packageAmount);
            placementDetails.setPlacementStatus(placementStatus);
            student.setPlacementDetails(placementDetails);
            return studentRepository.save(student);
        }
        return null;
    }
    
    public Student verifyInternship(String email, int internshipIndex) {
        Optional<Student> studentOpt = studentRepository.findByEmail(email);
        if (studentOpt.isPresent()) {
            Student student = studentOpt.get();
            List<Student.Internship> internships = student.getInternships();
            if (internshipIndex >= 0 && internshipIndex < internships.size()) {
                internships.get(internshipIndex).setVerified(true);
                student.setInternships(internships);
                return studentRepository.save(student);
            }
        }
        return null;
    }
    
    public Student verifyPlacement(String email) {
        Optional<Student> studentOpt = studentRepository.findByEmail(email);
        if (studentOpt.isPresent()) {
            Student student = studentOpt.get();
            if (student.getPlacementDetails() != null) {
                student.getPlacementDetails().setVerified(true);
                return studentRepository.save(student);
            }
        }
        return null;
    }

    public Student createStudentWithRawPassword(String email,
                                                String name,
                                                String department,
                                                String year,
                                                Double cgpa,
                                                String rawPassword) {
        if (studentRepository.existsByEmail(email)) {
            return null;
        }
        Student student = new Student();
        student.setEmail(email);
        student.setName(name != null ? name : email);
        student.setDepartment(department);
        student.setYear(year);
        student.setCgpa(cgpa);
        student.setPassword(passwordEncoder.encode(rawPassword));
        return studentRepository.save(student);
    }

    public boolean resetPassword(String email, String rawPassword) {
        Optional<Student> studentOpt = studentRepository.findByEmail(email);
        if (studentOpt.isEmpty()) {
            return false;
        }
        Student student = studentOpt.get();
        student.setPassword(passwordEncoder.encode(rawPassword));
        studentRepository.save(student);
        return true;
    }
}
