package com.careertracker.repository;

import com.careertracker.model.PlacementDrive;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface PlacementDriveRepository extends MongoRepository<PlacementDrive, String> {
}

