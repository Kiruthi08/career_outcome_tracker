package com.careertracker.repository;

import com.careertracker.model.Feedback;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface FeedbackRepository extends MongoRepository<Feedback, String> {
    List<Feedback> findTop5ByStudentEmailOrderByCreatedAtDesc(String studentEmail);
}

