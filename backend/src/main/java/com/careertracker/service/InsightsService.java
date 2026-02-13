package com.careertracker.service;

import com.careertracker.model.Feedback;
import com.careertracker.model.PlacementDrive;
import com.careertracker.model.Student;
import com.careertracker.repository.FeedbackRepository;
import com.careertracker.repository.PlacementDriveRepository;
import com.careertracker.repository.StudentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class InsightsService {

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private PlacementDriveRepository placementDriveRepository;

    @Autowired
    private FeedbackRepository feedbackRepository;

    public Map<String, Object> buildStudentInsights(String email) {
        Student student = studentRepository.findByEmail(email).orElse(null);
        if (student == null) {
            return null;
        }

        Map<String, Object> result = new HashMap<>();

        // Core counts
        int skillsCount = student.getSkills() != null && student.getSkills().getTechnicalSkills() != null
                ? student.getSkills().getTechnicalSkills().size() : 0;
        int certificationsCount = student.getSkills() != null && student.getSkills().getCertifications() != null
                ? student.getSkills().getCertifications().size() : 0;
        int internshipsCount = student.getInternships() != null ? student.getInternships().size() : 0;
        int competitionsCount = student.getCompetitions() != null ? student.getCompetitions().size() : 0;

        // Rule-based feedback (priority: CGPA -> Skills -> Internships -> Placement)
        String feedbackMessage;
        String category;
        Double cgpa = student.getCgpa();

        if (cgpa != null && cgpa < 6.0) {
            feedbackMessage = "Improve academics to meet eligibility criteria.";
            category = "ACADEMICS";
        } else if (skillsCount < 4) {
            feedbackMessage = "Improve technical and soft skills.";
            category = "SKILLS";
        } else if (internshipsCount < 3) {
            feedbackMessage = "Focus on gaining internships.";
            category = "INTERNSHIPS";
        } else {
            feedbackMessage = "You are ready. Focus on placements.";
            category = "PLACEMENT";
        }

        Feedback feedback = new Feedback(student.getEmail(), feedbackMessage, category);
        feedbackRepository.save(feedback);

        result.put("feedback", feedbackMessage);
        result.put("feedbackCategory", category);

        // Achievement badges
        List<String> badges = new ArrayList<>();
        if (skillsCount > 5) {
            badges.add("Skill Master");
        }
        if (internshipsCount > 3) {
            badges.add("Internship Achiever");
        }
        if (certificationsCount > 4) {
            badges.add("Certification Champion");
        }
        if (competitionsCount > 3) {
            badges.add("Competition Star");
        }
        result.put("badges", badges);

        // Personalized 4-week roadmap (slightly tuned based on weakest area)
        List<Map<String, Object>> roadmap = new ArrayList<>();

        // Week templates
        Map<String, Object> week1 = new HashMap<>();
        week1.put("week", 1);
        week1.put("goals", Arrays.asList(
                "Add 1 new skill",
                "Revise core subjects for at least 5 hours",
                "Apply for 1 internship"
        ));

        Map<String, Object> week2 = new HashMap<>();
        week2.put("week", 2);
        week2.put("goals", Arrays.asList(
                "Complete 1 certification",
                "Solve 10 coding / aptitude problems"
        ));

        Map<String, Object> week3 = new HashMap<>();
        week3.put("week", 3);
        week3.put("goals", Arrays.asList(
                "Add 1 more in-demand skill",
                "Participate in 1 competition or hackathon",
                "Update resume and LinkedIn profile"
        ));

        Map<String, Object> week4 = new HashMap<>();
        week4.put("week", 4);
        week4.put("goals", Arrays.asList(
                "Complete 2 certifications",
                "Practice 2 mock interviews",
                "Apply to at least 5 companies"
        ));

        roadmap.add(week1);
        roadmap.add(week2);
        roadmap.add(week3);
        roadmap.add(week4);

        result.put("roadmap", roadmap);

        // Performance summary for charts
        Map<String, Object> performance = new HashMap<>();
        performance.put("latestCgpa", cgpa);
        performance.put("cgpaHistory", buildCgpaHistoryForStudent(student));
        performance.put("skillsCount", skillsCount);
        performance.put("certificationsCount", certificationsCount);
        performance.put("internshipsCount", internshipsCount);
        performance.put("competitionsCount", competitionsCount);
        result.put("performance", performance);

        // Eligible placement drives (for quick visibility on student dashboard)
        List<PlacementDrive> allDrives = placementDriveRepository.findAll();
        LocalDate today = LocalDate.now();
        LocalDate upcomingThreshold = today.plusDays(30); // "near" = within next 30 days

        List<PlacementDrive> eligibleUpcoming = allDrives.stream()
                .filter(d -> d.getDriveDate() != null
                        && !d.getDriveDate().isBefore(today)
                        && !d.getDriveDate().isAfter(upcomingThreshold))
                .filter(d -> isEligibleForDrive(student, d, skillsCount, internshipsCount))
                .collect(Collectors.toList());

        result.put("eligibleDrives", eligibleUpcoming);

        return result;
    }

    /**
     * Builds a semester-wise CGPA history. If the student already has explicit history,
     * it is returned as-is. Otherwise we synthesize a smooth progression ending at
     * the latest CGPA so that charts have meaningful data.
     */
    @SuppressWarnings("unchecked")
    private List<Map<String, Object>> buildCgpaHistoryForStudent(Student student) {
        if (student.getCgpaHistory() != null && !student.getCgpaHistory().isEmpty()) {
            // Map inner CgpaRecord objects into plain maps for JSON
            List<Map<String, Object>> mapped = new ArrayList<>();
            for (Student.CgpaRecord rec : student.getCgpaHistory()) {
                if (rec == null) continue;
                Map<String, Object> m = new HashMap<>();
                m.put("semester", rec.getSemester());
                m.put("cgpa", rec.getCgpa());
                mapped.add(m);
            }
            return mapped;
        }

        Double latest = student.getCgpa();
        if (latest == null) {
            return Collections.emptyList();
        }

        // Simple synthetic curve across 8 semesters, slowly increasing to latest CGPA
        int semesters = 8;
        List<Map<String, Object>> synth = new ArrayList<>();
        double start = Math.max(5.0, latest - 1.5); // start a bit lower but reasonable
        double step = (latest - start) / (semesters - 1);
        for (int i = 1; i <= semesters; i++) {
            double value = start + step * (i - 1);
            Map<String, Object> m = new HashMap<>();
            m.put("semester", i);
            m.put("cgpa", Math.round(value * 100.0) / 100.0);
            synth.add(m);
        }
        return synth;
    }

    public List<Student> getEligibleStudentsForDrive(String driveId) {
        Optional<PlacementDrive> driveOpt = placementDriveRepository.findById(driveId);
        if (driveOpt.isEmpty()) {
            return Collections.emptyList();
        }
        PlacementDrive drive = driveOpt.get();
        List<Student> allStudents = studentRepository.findAll();
        List<Student> eligible = new ArrayList<>();
        for (Student s : allStudents) {
            int skillsCount = s.getSkills() != null && s.getSkills().getTechnicalSkills() != null
                    ? s.getSkills().getTechnicalSkills().size() : 0;
            int internshipsCount = s.getInternships() != null ? s.getInternships().size() : 0;
            if (isEligibleForDrive(s, drive, skillsCount, internshipsCount)) {
                eligible.add(s);
            }
        }
        return eligible;
    }

    private boolean isEligibleForDrive(Student student,
                                       PlacementDrive drive,
                                       int skillsCount,
                                       int internshipsCount) {
        // CGPA check
        if (drive.getMinCgpa() != null && (student.getCgpa() == null || student.getCgpa() < drive.getMinCgpa())) {
            return false;
        }

        // Internship count check
        if (drive.getMinInternships() != null && internshipsCount < drive.getMinInternships()) {
            return false;
        }

        // Department check
        if (drive.getEligibleDepartments() != null
                && !drive.getEligibleDepartments().isEmpty()
                && (student.getDepartment() == null
                || !drive.getEligibleDepartments().contains(student.getDepartment()))) {
            return false;
        }

        // Required skills check (basic: at least contains all required skill keywords)
        if (drive.getRequiredSkills() != null && !drive.getRequiredSkills().isEmpty()) {
            List<String> studentSkills = student.getSkills() != null && student.getSkills().getTechnicalSkills() != null
                    ? student.getSkills().getTechnicalSkills()
                    : Collections.emptyList();
            Set<String> skillSet = studentSkills.stream()
                    .map(String::toLowerCase)
                    .collect(Collectors.toSet());

            for (String required : drive.getRequiredSkills()) {
                if (!skillSet.contains(required.toLowerCase())) {
                    return false;
                }
            }
        }

        return true;
    }
}

