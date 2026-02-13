package com.careertracker.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Document(collection = "feedback")
public class Feedback {

    @Id
    private String id;

    private String studentEmail;
    private String message;
    private String category; // ACADEMICS, SKILLS, INTERNSHIPS, PLACEMENT
    private Instant createdAt;

    public Feedback() {
    }

    public Feedback(String studentEmail, String message, String category) {
        this.studentEmail = studentEmail;
        this.message = message;
        this.category = category;
        this.createdAt = Instant.now();
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getStudentEmail() {
        return studentEmail;
    }

    public void setStudentEmail(String studentEmail) {
        this.studentEmail = studentEmail;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Instant createdAt) {
        this.createdAt = createdAt;
    }
}

