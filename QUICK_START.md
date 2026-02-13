# Quick Start Guide

## The 404 Error You're Seeing

The error "Cannot open document for: /api" means the **backend server is not running**. The frontend is trying to connect to the API, but Spring Boot isn't started yet.

## How to Fix It

### Step 1: Start MongoDB
Make sure MongoDB is running on your system:
```bash
# Windows (if installed as service)
net start MongoDB

# Or check if MongoDB is running on port 27017
```

### Step 2: Start the Backend Server

Open a terminal/command prompt and navigate to the backend folder:

```bash
cd backend
```

Then run:
```bash
mvn spring-boot:run
```

**OR** if you have Maven installed globally:
```bash
mvnw spring-boot:run
```

Wait for the message:
```
Started CareerTrackerApplication in X.XXX seconds
```

The backend will be running on: `http://localhost:8080`

### Step 3: Test the Backend

Open your browser and go to:
- `http://localhost:8080/api` - Should show API information
- `http://localhost:8080/api/health` - Should show {"status":"UP"}

### Step 4: Open the Frontend

1. Open the `frontend` folder in VS Code
2. Right-click on `index.html`
3. Select "Open with Live Server" (or use any local server)
4. The login page should now connect to the backend

## Troubleshooting

### "Port 8080 already in use"
- Another application is using port 8080
- Change the port in `backend/src/main/resources/application.properties`:
  ```
  server.port=8081
  ```
- Then update `frontend/script.js`:
  ```javascript
  const API_BASE_URL = 'http://localhost:8081/api';
  ```

### "Cannot connect to MongoDB"
- Make sure MongoDB is installed and running
- Check MongoDB is on `localhost:27017`
- Verify in `application.properties` the MongoDB settings are correct

### "Maven not found"
- Install Maven from https://maven.apache.org/download.cgi
- Or use the Maven wrapper: `./mvnw spring-boot:run` (Windows: `mvnw.cmd spring-boot:run`)

## Testing the Login

Before you can login, you need to create users in MongoDB:

### Option 1: Using MongoDB Compass
1. Connect to `mongodb://localhost:27017`
2. Create database: `career_tracker`
3. Create collection: `students` or `admins`
4. Insert document:
   ```json
   {
     "email": "student@test.com",
     "password": "test123",
     "name": "Test Student"
   }
   ```

### Option 2: Using the Registration API
Once backend is running, you can register a student via API call or create a simple registration page.

## Verify Everything Works

1. ✅ MongoDB running
2. ✅ Backend running on http://localhost:8080
3. ✅ Can access http://localhost:8080/api/health
4. ✅ Frontend opened in browser
5. ✅ No 404 errors in browser console

Once all these are checked, the application should work!
