package com.careertracker.controller;

import com.careertracker.model.PlacementDrive;
import com.careertracker.model.Student;
import com.careertracker.repository.PlacementDriveRepository;
import com.careertracker.service.InsightsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/drives")
@CrossOrigin(origins = "*")
@PreAuthorize("hasRole('ADMIN')")
public class PlacementDriveController {

    @Autowired
    private PlacementDriveRepository placementDriveRepository;

    @Autowired
    private InsightsService insightsService;

    @PostMapping
    public ResponseEntity<PlacementDrive> createDrive(@RequestBody Map<String, Object> request) {
        PlacementDrive drive = new PlacementDrive();
        drive.setCompanyName((String) request.get("companyName"));
        drive.setJobRole((String) request.get("jobRole"));

        String driveDateStr = (String) request.get("driveDate");
        if (driveDateStr != null && !driveDateStr.isBlank()) {
            drive.setDriveDate(LocalDate.parse(driveDateStr));
        }

        if (request.get("minCgpa") instanceof Number) {
            drive.setMinCgpa(((Number) request.get("minCgpa")).doubleValue());
        }
        if (request.get("minInternships") instanceof Number) {
            drive.setMinInternships(((Number) request.get("minInternships")).intValue());
        }

        @SuppressWarnings("unchecked")
        List<String> requiredSkills = (List<String>) request.get("requiredSkills");
        @SuppressWarnings("unchecked")
        List<String> eligibleDepartments = (List<String>) request.get("eligibleDepartments");

        drive.setRequiredSkills(requiredSkills);
        drive.setEligibleDepartments(eligibleDepartments);

        PlacementDrive saved = placementDriveRepository.save(drive);
        return ResponseEntity.ok(saved);
    }

    @GetMapping
    public ResponseEntity<List<PlacementDrive>> getAllDrives() {
        return ResponseEntity.ok(placementDriveRepository.findAll());
    }

    @GetMapping("/upcoming")
    public ResponseEntity<List<PlacementDrive>> getUpcomingDrives() {
        LocalDate today = LocalDate.now();
        LocalDate threshold = today.plusDays(30);

        List<PlacementDrive> all = placementDriveRepository.findAll();
        List<PlacementDrive> upcoming = all.stream()
                .filter(d -> d.getDriveDate() != null
                        && !d.getDriveDate().isBefore(today)
                        && !d.getDriveDate().isAfter(threshold))
                .toList();
        return ResponseEntity.ok(upcoming);
    }

    @GetMapping("/{id}/eligible-students")
    public ResponseEntity<List<Student>> getEligibleStudents(@PathVariable String id) {
        List<Student> eligible = insightsService.getEligibleStudentsForDrive(id);
        return ResponseEntity.ok(eligible);
    }
}

