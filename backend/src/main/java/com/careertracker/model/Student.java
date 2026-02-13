package com.careertracker.model;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.util.List;
import java.time.Instant;

@Document(collection = "students")
public class Student {
    
    @Id
    private String studentId;
    @NotBlank(message = "Name is required")
    private String name;
    
    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email format")
    private String email;
    
    @NotBlank(message = "Password is required")
    @Size(min = 6, message = "Password must be at least 6 characters")
    private String password;
    private String department;
    private String year;
    // Latest overall CGPA snapshot for quick access
    private Double cgpa;
    // Semester-wise CGPA progression (for analytics/graphs)
    private List<CgpaRecord> cgpaHistory;
    // Approved skills (visible on dashboard)
    private Skills skills;
    // Student-submitted skills waiting for admin decision
    private SkillsRequest skillsRequest;
    private List<Internship> internships;
    private PlacementDetails placementDetails;
    // Simple competition tracking used for achievement badges
    private List<String> competitions;
    
    // Constructors
    public Student() {
    }
    
    public Student(String email, String password) {
        this.email = email;
        this.password = password;
    }
    
    // Getters and Setters
    public String getStudentId() {
        return studentId;
    }
    
    public void setStudentId(String studentId) {
        this.studentId = studentId;
    }
    
    public String getName() {
        return name;
    }
    
    public void setName(String name) {
        this.name = name;
    }
    
    public String getEmail() {
        return email;
    }
    
    public void setEmail(String email) {
        this.email = email;
    }
    
    public String getPassword() {
        return password;
    }
    
    public void setPassword(String password) {
        this.password = password;
    }
    
    public String getDepartment() {
        return department;
    }
    
    public void setDepartment(String department) {
        this.department = department;
    }
    
    public String getYear() {
        return year;
    }
    
    public void setYear(String year) {
        this.year = year;
    }
    
    public Double getCgpa() {
        return cgpa;
    }
    
    public void setCgpa(Double cgpa) {
        this.cgpa = cgpa;
    }

    public List<CgpaRecord> getCgpaHistory() {
        return cgpaHistory;
    }

    public void setCgpaHistory(List<CgpaRecord> cgpaHistory) {
        this.cgpaHistory = cgpaHistory;
    }
    
    public Skills getSkills() {
        return skills;
    }
    
    public void setSkills(Skills skills) {
        this.skills = skills;
    }

    public SkillsRequest getSkillsRequest() {
        return skillsRequest;
    }

    public void setSkillsRequest(SkillsRequest skillsRequest) {
        this.skillsRequest = skillsRequest;
    }
    
    public List<Internship> getInternships() {
        return internships;
    }
    
    public void setInternships(List<Internship> internships) {
        this.internships = internships;
    }
    
    public PlacementDetails getPlacementDetails() {
        return placementDetails;
    }
    
    public void setPlacementDetails(PlacementDetails placementDetails) {
        this.placementDetails = placementDetails;
    }

    public List<String> getCompetitions() {
        return competitions;
    }

    public void setCompetitions(List<String> competitions) {
        this.competitions = competitions;
    }
    
    // Inner Classes
    public static class CgpaRecord {
        private Integer semester; // 1..8
        private Double cgpa;

        public CgpaRecord() {
        }

        public Integer getSemester() {
            return semester;
        }

        public void setSemester(Integer semester) {
            this.semester = semester;
        }

        public Double getCgpa() {
            return cgpa;
        }

        public void setCgpa(Double cgpa) {
            this.cgpa = cgpa;
        }
    }

    public static class Skills {
        private List<String> technicalSkills;
        private List<String> certifications;
        private List<String> projects;
        
        public Skills() {
        }
        
        public List<String> getTechnicalSkills() {
            return technicalSkills;
        }
        
        public void setTechnicalSkills(List<String> technicalSkills) {
            this.technicalSkills = technicalSkills;
        }
        
        public List<String> getCertifications() {
            return certifications;
        }
        
        public void setCertifications(List<String> certifications) {
            this.certifications = certifications;
        }
        
        public List<String> getProjects() {
            return projects;
        }
        
        public void setProjects(List<String> projects) {
            this.projects = projects;
        }
    }

    public static class SkillsRequest {
        public enum Status { PENDING, APPROVED, REJECTED }

        private Skills skills;
        private Status status;
        private Instant submittedAt;
        private Instant reviewedAt;
        private String rejectionReason;

        public SkillsRequest() {
        }

        public Skills getSkills() {
            return skills;
        }

        public void setSkills(Skills skills) {
            this.skills = skills;
        }

        public Status getStatus() {
            return status;
        }

        public void setStatus(Status status) {
            this.status = status;
        }

        public Instant getSubmittedAt() {
            return submittedAt;
        }

        public void setSubmittedAt(Instant submittedAt) {
            this.submittedAt = submittedAt;
        }

        public Instant getReviewedAt() {
            return reviewedAt;
        }

        public void setReviewedAt(Instant reviewedAt) {
            this.reviewedAt = reviewedAt;
        }

        public String getRejectionReason() {
            return rejectionReason;
        }

        public void setRejectionReason(String rejectionReason) {
            this.rejectionReason = rejectionReason;
        }
    }
    
    public static class Internship {
        private String companyName;
        private String role;
        private Integer duration;
        private String status;
        private Boolean verified;
        
        public Internship() {
            this.verified = false;
        }
        
        public String getCompanyName() {
            return companyName;
        }
        
        public void setCompanyName(String companyName) {
            this.companyName = companyName;
        }
        
        public String getRole() {
            return role;
        }
        
        public void setRole(String role) {
            this.role = role;
        }
        
        public Integer getDuration() {
            return duration;
        }
        
        public void setDuration(Integer duration) {
            this.duration = duration;
        }
        
        public String getStatus() {
            return status;
        }
        
        public void setStatus(String status) {
            this.status = status;
        }
        
        public Boolean getVerified() {
            return verified;
        }
        
        public void setVerified(Boolean verified) {
            this.verified = verified;
        }
    }
    
    public static class PlacementDetails {
        private String companyName;
        private String jobRole;
        private Double packageAmount;
        private String placementStatus;
        private Boolean verified;
        
        public PlacementDetails() {
            this.verified = false;
        }
        
        public String getCompanyName() {
            return companyName;
        }
        
        public void setCompanyName(String companyName) {
            this.companyName = companyName;
        }
        
        public String getJobRole() {
            return jobRole;
        }
        
        public void setJobRole(String jobRole) {
            this.jobRole = jobRole;
        }
        
        public Double getPackage() {
            return packageAmount;
        }
        
        public void setPackage(Double packageAmount) {
            this.packageAmount = packageAmount;
        }
        
        public String getPlacementStatus() {
            return placementStatus;
        }
        
        public void setPlacementStatus(String placementStatus) {
            this.placementStatus = placementStatus;
        }
        
        public Boolean getVerified() {
            return verified;
        }
        
        public void setVerified(Boolean verified) {
            this.verified = verified;
        }
    }
}
