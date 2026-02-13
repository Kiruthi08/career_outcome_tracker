package com.careertracker.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDate;
import java.util.List;

@Document(collection = "placementDrives")
public class PlacementDrive {

    @Id
    private String id;

    private String companyName;
    private String jobRole;
    private LocalDate driveDate;

    // Eligibility criteria
    private Double minCgpa;
    private Integer minInternships;
    private List<String> requiredSkills;
    private List<String> eligibleDepartments; // e.g. [\"CSE\", \"IT\"]

    public PlacementDrive() {
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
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

    public LocalDate getDriveDate() {
        return driveDate;
    }

    public void setDriveDate(LocalDate driveDate) {
        this.driveDate = driveDate;
    }

    public Double getMinCgpa() {
        return minCgpa;
    }

    public void setMinCgpa(Double minCgpa) {
        this.minCgpa = minCgpa;
    }

    public Integer getMinInternships() {
        return minInternships;
    }

    public void setMinInternships(Integer minInternships) {
        this.minInternships = minInternships;
    }

    public List<String> getRequiredSkills() {
        return requiredSkills;
    }

    public void setRequiredSkills(List<String> requiredSkills) {
        this.requiredSkills = requiredSkills;
    }

    public List<String> getEligibleDepartments() {
        return eligibleDepartments;
    }

    public void setEligibleDepartments(List<String> eligibleDepartments) {
        this.eligibleDepartments = eligibleDepartments;
    }
}

