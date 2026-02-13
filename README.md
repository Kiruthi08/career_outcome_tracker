# Career Outcome Tracker

A full-stack web application for tracking students' academic and career outcomes, developed using HTML, CSS, JavaScript, Java Spring Boot, and MongoDB.

## Technology Stack

- **Frontend**: HTML, CSS, JavaScript
- **Backend**: Java, Spring Boot
- **Database**: MongoDB
- **Tools**: Visual Studio Code, MongoDB Compass (optional), Chrome/Edge Browser

## Project Structure

```
Career-Outcome-Tracker
│
├── frontend
│   ├── index.html                (Login page)
│   ├── student-dashboard.html    (Student dashboard)
│   ├── academic.html             (Academic details)
│   ├── skills.html               (Skills & certifications)
│   ├── internship.html           (Internship tracking)
│   ├── placement.html            (Placement tracking)
│   ├── admin-dashboard.html      (Admin dashboard)
│   ├── style.css                 (All UI styles)
│   └── script.js                 (Frontend logic)
│
└── backend
    └── src/main
        ├── java/com/careertracker
        │   ├── CareerTrackerApplication.java
        │   ├── controller
        │   │   ├── AuthController.java
        │   │   ├── StudentController.java
        │   │   └── AdminController.java
        │   ├── model
        │   │   ├── Student.java
        │   │   └── Admin.java
        │   ├── repository
        │   │   ├── StudentRepository.java
        │   │   └── AdminRepository.java
        │   ├── service
        │   │   └── StudentService.java
        │   └── config
        │       └── CorsConfig.java
        └── resources
            └── application.properties
```

## Prerequisites

1. **Java Development Kit (JDK) 17** or higher
2. **Maven** (for building Spring Boot project)
3. **MongoDB** (running on localhost:27017)
4. **Web Browser** (Chrome/Edge)
5. **Visual Studio Code** or any IDE

## Setup Instructions

### 1. MongoDB Setup

1. Install MongoDB from [mongodb.com](https://www.mongodb.com/try/download/community)
2. Start MongoDB service:
   ```bash
   # Windows
   net start MongoDB
   
   # Or run mongod.exe directly
   ```
3. Verify MongoDB is running on `localhost:27017`

### 2. Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Build the project using Maven:
   ```bash
   mvn clean install
   ```

3. Run the Spring Boot application:
   ```bash
   mvn spring-boot:run
   ```
   
   Or run `CareerTrackerApplication.java` directly from your IDE.

4. The backend will start on `http://localhost:8080`

### 3. Frontend Setup

1. Open the `frontend` folder in Visual Studio Code
2. Install a Live Server extension (e.g., "Live Server" by Ritwick Dey)
3. Right-click on `index.html` and select "Open with Live Server"
4. The frontend will open in your browser (usually `http://localhost:5500`)

**Note**: Update the `API_BASE_URL` in `frontend/script.js` if your backend runs on a different port.

### 4. Initial Data Setup

To create test users, you can use MongoDB Compass or add them via the registration endpoint:

**Create Admin User** (using MongoDB Compass):
```json
{
  "email": "admin@college.edu",
  "password": "admin123"
}
```

**Create Student User** (via registration API or MongoDB):
```json
{
  "email": "student@college.edu",
  "password": "student123",
  "name": "John Doe"
}
```

## Features

### Student Features
- Login to system
- View academic records
- Update skills & certifications
- Enter internship details
- Enter placement details
- View career outcome dashboard

### Admin Features
- Login as admin
- Add/update academic records
- Verify internship details
- Verify placement details
- View all students
- Generate career outcome reports

## API Endpoints

### Authentication
- `POST /api/auth/login` - Login (Student/Admin)
- `POST /api/auth/register` - Register new student

### Student Endpoints
- `GET /api/students/{email}` - Get student details
- `PUT /api/students/{email}/academic` - Update academic details
- `PUT /api/students/{email}/skills` - Update skills
- `POST /api/students/{email}/internships` - Add internship
- `PUT /api/students/{email}/placement` - Update placement details

### Admin Endpoints
- `GET /api/admin/students` - Get all students
- `PUT /api/admin/students/{email}/academic` - Update student academic record
- `PUT /api/admin/students/{email}/internships/{index}/verify` - Verify internship
- `PUT /api/admin/students/{email}/placement/verify` - Verify placement
- `GET /api/admin/report` - Generate career outcome report

## Database Collections

### Students Collection
```json
{
  "studentId": "unique_id",
  "name": "Student Name",
  "email": "student@email.com",
  "password": "password",
  "department": "Computer Science",
  "year": "4",
  "cgpa": 8.5,
  "skills": {
    "technicalSkills": ["Java", "Python"],
    "certifications": ["AWS Certified"],
    "projects": ["Project 1"]
  },
  "internships": [
    {
      "companyName": "Company Name",
      "role": "Developer",
      "duration": 6,
      "status": "Completed",
      "verified": false
    }
  ],
  "placementDetails": {
    "companyName": "Company Name",
    "jobRole": "Software Engineer",
    "package": 8.5,
    "placementStatus": "Selected",
    "verified": false
  }
}
```

### Admins Collection
```json
{
  "adminId": "unique_id",
  "email": "admin@email.com",
  "password": "password"
}
```

## System Architecture

The system follows a **3-tier architecture**:

1. **Presentation Layer** – HTML, CSS, JavaScript
2. **Application Layer** – Java Spring Boot
3. **Data Layer** – MongoDB

Frontend communicates with backend using REST APIs.

## Development Notes

- CORS is configured to allow requests from frontend
- Password storage is plain text (for demo purposes - use encryption in production)
- MongoDB connection is configured in `application.properties`
- All API responses follow JSON format

## Troubleshooting

1. **Backend won't start**: Check if MongoDB is running and port 8080 is available
2. **CORS errors**: Verify `CorsConfig.java` is properly configured
3. **Frontend can't connect**: Check `API_BASE_URL` in `script.js` matches backend URL
4. **MongoDB connection error**: Verify MongoDB is running on `localhost:27017`

## License

This project is developed for educational purposes.
"# career_outcome_tracker" 
