# How to Run Career Outcome Tracker

## 🚀 Quick Start (Demo Mode - No Backend/DB Needed!)

**This is the easiest way to test the application:**

1. **Open the frontend folder**
   - Navigate to `frontend` folder in your project

2. **Open `index.html` in your browser**
   - **Option A**: Double-click `index.html` (works in Chrome/Edge)
   - **Option B**: Right-click `index.html` → "Open with" → Chrome/Edge
   - **Option C**: Use VS Code Live Server extension

3. **Login with demo credentials:**
   - **Student**: 
     - Email: `student@test.com`
     - Password: `test123`
   - **Admin**: 
     - Email: `admin@test.com`
     - Password: `admin123`

4. **That's it!** The app will automatically use localStorage (mock data) when backend is not detected.

---

## 🔧 Full Setup (With Backend & MongoDB)

### Prerequisites:
- ✅ Java JDK 17+ installed
- ✅ Maven installed
- ✅ MongoDB installed and running

### Step 1: Start MongoDB

**Windows:**
```bash
# If MongoDB is installed as a service:
net start MongoDB

# Or start MongoDB manually:
mongod
```

**Verify MongoDB is running:**
- Should be listening on `localhost:27017`
- You can check with MongoDB Compass or command line

### Step 2: Start Backend Server

Open a terminal/command prompt:

```bash
# Navigate to backend folder
cd backend

# Run Spring Boot application
mvn spring-boot:run
```

**Wait for this message:**
```
Started CareerTrackerApplication in X.XXX seconds
```

The backend will run on: `http://localhost:8080`

### Step 3: Open Frontend

1. Open `frontend/index.html` in your browser
2. The app will automatically connect to the backend
3. Login with your credentials (or create new ones via registration)

---

## 📝 Testing the Application

### Student Flow:
1. Login as student → `student@test.com` / `test123`
2. View dashboard with stats
3. Update Academic Details (Department, Year, CGPA)
4. Add Skills & Certifications
5. Add Internship details
6. Update Placement information

### Admin Flow:
1. Login as admin → `admin@test.com` / `admin123`
2. View all students
3. Update student academic records
4. Verify internships
5. Verify placements
6. Generate career outcome report

---

## 🐛 Troubleshooting

### "Cannot connect to backend"
- **Solution**: The app automatically switches to Demo Mode (localStorage)
- You can still test everything without backend!

### "Port 8080 already in use"
- Change port in `backend/src/main/resources/application.properties`:
  ```
  server.port=8081
  ```
- Update `frontend/script.js`:
  ```javascript
  const API_BASE_URL = 'http://localhost:8081/api';
  ```

### "MongoDB connection error"
- Make sure MongoDB is running
- Check `application.properties` has correct MongoDB settings
- Default: `localhost:27017`

### "Maven not found"
- Install Maven: https://maven.apache.org/download.cgi
- Or use: `./mvnw spring-boot:run` (Maven wrapper)

---

## 💡 Quick Tips

- **Demo Mode**: Works immediately, no setup needed!
- **Full Mode**: Requires MongoDB + Backend running
- **Data Persistence**: Demo mode uses browser localStorage (clears on browser clear)
- **Real Mode**: Data stored in MongoDB (persistent)

---

## 🎯 Recommended: Start with Demo Mode

Just open `frontend/index.html` and start testing! No installation needed.
