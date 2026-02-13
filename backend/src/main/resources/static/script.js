// API Base URL - Update this to match your Spring Boot server
const API_BASE_URL = 'http://localhost:8081/api';

// Demo mode (no backend / no DB)
let USE_MOCK_API = true;
const MOCK_DB_KEY = 'careerTrackerMockDb_v1';

// Store current user session
let currentUser = null;
let currentRole = null;

function seedMockDataIfNeeded() {
    const existing = localStorage.getItem(MOCK_DB_KEY);
    if (existing) return;

    const seed = {
        students: {
            'student@test.com': {
                studentId: 'S001',
                name: 'Test Student',
                email: 'student@test.com',
                password: 'test123',
                department: 'CSE',
                year: '4',
                cgpa: 8.4,
                skills: {
                    technicalSkills: ['Java', 'JavaScript'],
                    certifications: ['AWS Cloud Practitioner'],
                    projects: ['Career Outcome Tracker']
                },
                skillsRequest: null,
                internships: [
                    { companyName: 'DemoCorp', role: 'Intern', duration: 2, status: 'Completed', verified: false }
                ],
                placementDetails: {
                    companyName: '',
                    jobRole: '',
                    package: 0,
                    placementStatus: 'Not Placed',
                    verified: false
                }
            },
            'cse.alex@test.com': {
                studentId: 'S002',
                name: 'Alex Kumar',
                email: 'cse.alex@test.com',
                password: 'password',
                department: 'CSE',
                year: '4',
                cgpa: 9.1,
                skills: { technicalSkills: ['C++', 'Data Structures'], certifications: [], projects: [] },
                skillsRequest: null,
                internships: [],
                placementDetails: { companyName: '', jobRole: '', package: 0, placementStatus: 'Not Placed', verified: false }
            },
            'cse.ria@test.com': {
                studentId: 'S003',
                name: 'Ria Sharma',
                email: 'cse.ria@test.com',
                password: 'password',
                department: 'CSE',
                year: '3',
                cgpa: 8.6,
                skills: { technicalSkills: ['Java', 'SQL'], certifications: [], projects: [] },
                skillsRequest: null,
                internships: [],
                placementDetails: { companyName: '', jobRole: '', package: 0, placementStatus: 'Not Placed', verified: false }
            },
            'it.sam@test.com': {
                studentId: 'S004',
                name: 'Sam Lee',
                email: 'it.sam@test.com',
                password: 'password',
                department: 'IT',
                year: '4',
                cgpa: 7.8,
                skills: { technicalSkills: ['Networking', 'Linux'], certifications: [], projects: [] },
                skillsRequest: null,
                internships: [],
                placementDetails: { companyName: '', jobRole: '', package: 0, placementStatus: 'Not Placed', verified: false }
            },
            'it.maya@test.com': {
                studentId: 'S005',
                name: 'Maya Patel',
                email: 'it.maya@test.com',
                password: 'password',
                department: 'IT',
                year: '3',
                cgpa: 8.0,
                skills: { technicalSkills: ['Python', 'DevOps'], certifications: [], projects: [] },
                skillsRequest: null,
                internships: [],
                placementDetails: { companyName: '', jobRole: '', package: 0, placementStatus: 'Not Placed', verified: false }
            },
            'aids.john@test.com': {
                studentId: 'S006',
                name: 'John Doe',
                email: 'aids.john@test.com',
                password: 'password',
                department: 'AIDS',
                year: '2',
                cgpa: 7.2,
                skills: { technicalSkills: ['Bioinformatics'], certifications: [], projects: [] },
                skillsRequest: null,
                internships: [],
                placementDetails: { companyName: '', jobRole: '', package: 0, placementStatus: 'Not Placed', verified: false }
            },
            'aids.ania@test.com': {
                studentId: 'S007',
                name: 'Ania Kumar',
                email: 'aids.ania@test.com',
                password: 'password',
                department: 'AIDS',
                year: '4',
                cgpa: 8.3,
                skills: { technicalSkills: ['Data Analysis'], certifications: [], projects: [] },
                skillsRequest: null,
                internships: [],
                placementDetails: { companyName: '', jobRole: '', package: 0, placementStatus: 'Not Placed', verified: false }
            }
        },
        admins: {
            'admin@test.com': {
                adminId: 'A001',
                email: 'admin@test.com',
                password: 'admin123'
            }
        },
        placementDrives: []
    };

    localStorage.setItem(MOCK_DB_KEY, JSON.stringify(seed));
}

function readMockDb() {
    seedMockDataIfNeeded();
    return JSON.parse(localStorage.getItem(MOCK_DB_KEY) || '{}');
}

function writeMockDb(db) {
    localStorage.setItem(MOCK_DB_KEY, JSON.stringify(db));
}

function makeMockResponse(status, data) {
    return {
        ok: status >= 200 && status < 300,
        status,
        async json() {
            return data;
        }
    };
}

function safeStudentForClient(student) {
    if (!student) return student;
    const { password, ...rest } = student;
    return rest;
}

async function mockFetch(url, options = {}) {
    const method = (options.method || 'GET').toUpperCase();
    const rawPath = url.startsWith(API_BASE_URL) ? url.slice(API_BASE_URL.length) : url;
    const path = rawPath.startsWith('/') ? rawPath : `/${rawPath}`;

    const db = readMockDb();

    let body = null;
    if (options.body) {
        try { body = JSON.parse(options.body); } catch { body = null; }
    }

    // Health
    if (method === 'GET' && path === '/health') {
        return makeMockResponse(200, { status: 'UP', message: 'MOCK API running (no DB)' });
    }

    // Auth
    if (method === 'POST' && path === '/auth/login') {
        const { email, password, role } = body || {};
        if (!email || !password || !role) {
            return makeMockResponse(400, { success: false, message: 'Email, password, and role are required' });
        }

        if (String(role).toLowerCase() === 'student') {
            const student = db.students?.[email];
            if (student && student.password === password) {
                return makeMockResponse(200, { success: true, message: 'Login successful (demo mode)', email, role: 'student' });
            }
            return makeMockResponse(401, { success: false, message: 'Invalid email or password' });
        }

        if (String(role).toLowerCase() === 'admin') {
            const admin = db.admins?.[email];
            if (admin && admin.password === password) {
                return makeMockResponse(200, { success: true, message: 'Login successful (demo mode)', email, role: 'admin' });
            }
            return makeMockResponse(401, { success: false, message: 'Invalid email or password' });
        }

        return makeMockResponse(400, { success: false, message: 'Invalid role' });
    }

    if (method === 'POST' && path === '/auth/register') {
        const { email, password, name, role } = body || {};
        if (!email || !password) {
            return makeMockResponse(400, { success: false, message: 'Email and password are required' });
        }
        if (String(role || 'student').toLowerCase() !== 'student') {
            return makeMockResponse(400, { success: false, message: 'Registration only available for students' });
        }
        if (db.students?.[email]) {
            return makeMockResponse(400, { success: false, message: 'Email already exists' });
        }
        db.students = db.students || {};
        db.students[email] = {
            studentId: `S${Object.keys(db.students).length + 1}`.padStart(4, '0'),
            name: name || email,
            email,
            password,
            department: '',
            year: '',
            cgpa: null,
            skills: { technicalSkills: [], certifications: [], projects: [] },
            internships: [],
            placementDetails: { companyName: '', jobRole: '', package: 0, placementStatus: 'Not Placed', verified: false }
        };
        writeMockDb(db);
        return makeMockResponse(200, { success: true, message: 'Student registered successfully (demo mode)' });
    }

    // Students
    const studentMatch = path.match(/^\/students\/([^/]+)(\/.*)?$/);
    if (studentMatch) {
        const email = decodeURIComponent(studentMatch[1]);
        const tail = studentMatch[2] || '';
        const student = db.students?.[email];
        if (!student) return makeMockResponse(404, { message: 'Student not found' });

        if (method === 'GET' && tail === '') {
            return makeMockResponse(200, safeStudentForClient(student));
        }

        if (method === 'GET' && tail === '/insights') {
            // Build simple insights in JS mirroring backend rules
            const skillsCount = Array.isArray(student.skills?.technicalSkills) ? student.skills.technicalSkills.length : 0;
            const certificationsCount = Array.isArray(student.skills?.certifications) ? student.skills.certifications.length : 0;
            const internshipsCount = Array.isArray(student.internships) ? student.internships.length : 0;
            const competitionsCount = Array.isArray(student.competitions) ? student.competitions.length : 0;
            const cgpa = typeof student.cgpa === 'number' ? student.cgpa : null;

            let feedbackMessage;
            let category;
            if (cgpa !== null && cgpa < 6.0) {
                feedbackMessage = 'Improve academics to meet eligibility criteria.';
                category = 'ACADEMICS';
            } else if (skillsCount < 4) {
                feedbackMessage = 'Improve technical and soft skills.';
                category = 'SKILLS';
            } else if (internshipsCount < 3) {
                feedbackMessage = 'Focus on gaining internships.';
                category = 'INTERNSHIPS';
            } else {
                feedbackMessage = 'You are ready. Focus on placements.';
                category = 'PLACEMENT';
            }

            const badges = [];
            if (skillsCount > 5) badges.push('Skill Master');
            if (internshipsCount > 3) badges.push('Internship Achiever');
            if (certificationsCount > 4) badges.push('Certification Champion');
            if (competitionsCount > 3) badges.push('Competition Star');

            // Synthetic CGPA history
            const performance = {};
            performance.latestCgpa = cgpa;
            const history = [];
            if (cgpa !== null) {
                const semesters = 8;
                const start = Math.max(5, cgpa - 1.5);
                const step = (cgpa - start) / (semesters - 1 || 1);
                for (let i = 1; i <= semesters; i++) {
                    const value = start + step * (i - 1);
                    history.push({ semester: i, cgpa: Math.round(value * 100) / 100 });
                }
            }
            performance.cgpaHistory = history;
            performance.skillsCount = skillsCount;
            performance.certificationsCount = certificationsCount;
            performance.internshipsCount = internshipsCount;
            performance.competitionsCount = competitionsCount;

            // Simple static roadmap (same as backend)
            const roadmap = [
                { week: 1, goals: ['Add 1 new skill', 'Revise core subjects for at least 5 hours', 'Apply for 1 internship'] },
                { week: 2, goals: ['Complete 1 certification', 'Solve 10 coding / aptitude problems'] },
                { week: 3, goals: ['Add 1 more in-demand skill', 'Participate in 1 competition or hackathon', 'Update resume and LinkedIn profile'] },
                { week: 4, goals: ['Complete 2 certifications', 'Practice 2 mock interviews', 'Apply to at least 5 companies'] }
            ];

            // Eligible drives (within 30 days and matching basic criteria)
            const today = new Date();
            const threshold = new Date();
            threshold.setDate(threshold.getDate() + 30);
            const eligibleDrives = (db.placementDrives || []).filter(d => {
                if (!d.driveDate) return false;
                const dDate = new Date(d.driveDate);
                if (dDate < today || dDate > threshold) return false;
                if (typeof d.minCgpa === 'number' && (cgpa === null || cgpa < d.minCgpa)) return false;
                if (typeof d.minInternships === 'number' && internshipsCount < d.minInternships) return false;
                if (Array.isArray(d.eligibleDepartments) && d.eligibleDepartments.length) {
                    if (!student.department || !d.eligibleDepartments.includes(student.department)) return false;
                }
                if (Array.isArray(d.requiredSkills) && d.requiredSkills.length) {
                    const skillSet = new Set((student.skills?.technicalSkills || []).map(s => String(s).toLowerCase()));
                    for (const rs of d.requiredSkills) {
                        if (!skillSet.has(String(rs).toLowerCase())) return false;
                    }
                }
                return true;
            });

            return makeMockResponse(200, {
                feedback: feedbackMessage,
                feedbackCategory: category,
                badges,
                roadmap,
                performance,
                eligibleDrives
            });
        }

        if (method === 'PUT' && tail === '/academic') {
            return makeMockResponse(403, { success: false, message: 'Academic details can only be updated by Admin.' });
        }

        if (method === 'PUT' && tail === '/skills') {
            // Student submits skills request (pending)
            student.skillsRequest = {
                skills: {
                    technicalSkills: Array.isArray(body?.technicalSkills) ? body.technicalSkills : [],
                    certifications: Array.isArray(body?.certifications) ? body.certifications : [],
                    projects: Array.isArray(body?.projects) ? body.projects : []
                },
                status: 'PENDING',
                submittedAt: new Date().toISOString(),
                reviewedAt: null,
                rejectionReason: null
            };
            writeMockDb(db);
            return makeMockResponse(200, { success: true, message: 'Skills submitted for admin approval (demo mode)' });
        }

        if (method === 'POST' && tail === '/internships') {
            student.internships = student.internships || [];
            student.internships.push({
                companyName: body?.companyName || '',
                role: body?.role || '',
                duration: typeof body?.duration === 'number' ? body.duration : 0,
                status: body?.status || '',
                verified: false
            });
            writeMockDb(db);
            return makeMockResponse(200, { success: true, message: 'Internship added successfully (demo mode)' });
        }

        if (method === 'PUT' && tail === '/placement') {
            student.placementDetails = {
                ...(student.placementDetails || {}),
                companyName: body?.companyName || '',
                jobRole: body?.jobRole || '',
                package: typeof body?.package === 'number' ? body.package : (student.placementDetails?.package || 0),
                placementStatus: body?.placementStatus || '',
                verified: student.placementDetails?.verified || false
            };
            writeMockDb(db);
            return makeMockResponse(200, { success: true, message: 'Placement details updated successfully (demo mode)' });
        }
    }

    // Admin
    if (method === 'GET' && path === '/admin/students') {
        const students = Object.values(db.students || {}).map(safeStudentForClient);
        return makeMockResponse(200, students);
    }

    if (method === 'GET' && path === '/admin/skills/pending') {
        const pending = Object.values(db.students || {})
            .filter(s => s.skillsRequest && s.skillsRequest.status === 'PENDING')
            .map(safeStudentForClient);
        return makeMockResponse(200, pending);
    }

    const adminAcademicMatch = path.match(/^\/admin\/students\/([^/]+)\/academic$/);
    if (method === 'PUT' && adminAcademicMatch) {
        const email = decodeURIComponent(adminAcademicMatch[1]);
        const student = db.students?.[email];
        if (!student) return makeMockResponse(404, { message: 'Student not found' });
        student.department = body?.department ?? student.department;
        student.year = body?.year ?? student.year;
        student.cgpa = typeof body?.cgpa === 'number' ? body.cgpa : student.cgpa;
        writeMockDb(db);
        return makeMockResponse(200, { success: true, message: 'Academic record updated successfully (demo mode)' });
    }

    const approveSkillsMatch = path.match(/^\/admin\/students\/([^/]+)\/skills\/approve$/);
    if (method === 'PUT' && approveSkillsMatch) {
        const email = decodeURIComponent(approveSkillsMatch[1]);
        const student = db.students?.[email];
        if (!student || !student.skillsRequest || student.skillsRequest.status !== 'PENDING') {
            return makeMockResponse(400, { success: false, message: 'No pending skills request found for this student' });
        }
        student.skills = student.skillsRequest.skills;
        student.skillsRequest.status = 'APPROVED';
        student.skillsRequest.reviewedAt = new Date().toISOString();
        student.skillsRequest.rejectionReason = null;
        writeMockDb(db);
        return makeMockResponse(200, { success: true, message: 'Skills approved successfully (demo mode)' });
    }

    const rejectSkillsMatch = path.match(/^\/admin\/students\/([^/]+)\/skills\/reject$/);
    if (method === 'PUT' && rejectSkillsMatch) {
        const email = decodeURIComponent(rejectSkillsMatch[1]);
        const student = db.students?.[email];
        if (!student || !student.skillsRequest || student.skillsRequest.status !== 'PENDING') {
            return makeMockResponse(400, { success: false, message: 'No pending skills request found for this student' });
        }
        student.skillsRequest.status = 'REJECTED';
        student.skillsRequest.reviewedAt = new Date().toISOString();
        student.skillsRequest.rejectionReason = body?.reason || 'Rejected by admin';
        writeMockDb(db);
        return makeMockResponse(200, { success: true, message: 'Skills rejected (demo mode)' });
    }

    const verifyInternMatch = path.match(/^\/admin\/students\/([^/]+)\/internships\/(\d+)\/verify$/);
    if (method === 'PUT' && verifyInternMatch) {
        const email = decodeURIComponent(verifyInternMatch[1]);
        const idx = Number(verifyInternMatch[2]);
        const student = db.students?.[email];
        if (!student || !Array.isArray(student.internships) || !student.internships[idx]) {
            return makeMockResponse(400, { success: false, message: 'Failed to verify internship' });
        }
        student.internships[idx].verified = true;
        writeMockDb(db);
        return makeMockResponse(200, { success: true, message: 'Internship verified successfully (demo mode)' });
    }

    const verifyPlacementMatch = path.match(/^\/admin\/students\/([^/]+)\/placement\/verify$/);
    if (method === 'PUT' && verifyPlacementMatch) {
        const email = decodeURIComponent(verifyPlacementMatch[1]);
        const student = db.students?.[email];
        if (!student || !student.placementDetails) {
            return makeMockResponse(400, { success: false, message: 'Failed to verify placement' });
        }
        student.placementDetails.verified = true;
        writeMockDb(db);
        return makeMockResponse(200, { success: true, message: 'Placement verified successfully (demo mode)' });
    }

    if (method === 'GET' && path === '/admin/report') {
        const students = Object.values(db.students || {});
        const totalStudents = students.length;
        const placedStudents = students.filter(s => String(s.placementDetails?.placementStatus || '').toLowerCase() === 'selected').length;
        const totalInternships = students.reduce((acc, s) => acc + (Array.isArray(s.internships) ? s.internships.length : 0), 0);
        const cgpas = students.map(s => s.cgpa).filter(v => typeof v === 'number');
        const avgCgpa = cgpas.length ? (cgpas.reduce((a, b) => a + b, 0) / cgpas.length) : 0;

        const departmentCounts = {};
        const departmentPlacedCounts = {};
        for (const s of students) {
            const dept = s.department || 'UNKNOWN';
            departmentCounts[dept] = (departmentCounts[dept] || 0) + 1;
            if (String(s.placementDetails?.placementStatus || '').toLowerCase() === 'selected') {
                departmentPlacedCounts[dept] = (departmentPlacedCounts[dept] || 0) + 1;
            }
        }
        const departmentPlacementPercentages = {};
        Object.entries(departmentCounts).forEach(([dept, count]) => {
            const placed = departmentPlacedCounts[dept] || 0;
            departmentPlacementPercentages[dept] = count ? (placed * 100.0 / count) : 0;
        });

        return makeMockResponse(200, {
            totalStudents,
            placedStudents,
            placementRate: totalStudents ? (placedStudents * 100.0 / totalStudents) : 0,
            totalInternships,
            averageCgpa: avgCgpa,
            students: students.map(safeStudentForClient),
            departmentCounts,
            departmentPlacementPercentages
        });
    }

    // Admin create student
    if (method === 'POST' && path === '/admin/students') {
        const { email, name, department, year, cgpa, password } = body || {};
        if (!email || !password) {
            return makeMockResponse(400, { success: false, message: 'Email and password are required' });
        }
        if (db.students?.[email]) {
            return makeMockResponse(400, { success: false, message: 'Student with this email already exists' });
        }
        db.students = db.students || {};
        db.students[email] = {
            studentId: `S${Object.keys(db.students).length + 1}`.padStart(4, '0'),
            name: name || email,
            email,
            password,
            department: department || '',
            year: year || '4',
            cgpa: typeof cgpa === 'number' ? cgpa : null,
            skills: { technicalSkills: [], certifications: [], projects: [] },
            skillsRequest: null,
            internships: [],
            placementDetails: { companyName: '', jobRole: '', package: 0, placementStatus: 'Not Placed', verified: false }
        };
        writeMockDb(db);
        return makeMockResponse(200, { success: true, message: 'Student created successfully (demo mode)', email, generatedPassword: password });
    }

    // Admin reset password
    const resetPasswordMatch = path.match(/^\/admin\/students\/([^/]+)\/password$/);
    if (method === 'PUT' && resetPasswordMatch) {
        const email = decodeURIComponent(resetPasswordMatch[1]);
        const student = db.students?.[email];
        if (!student) {
            return makeMockResponse(404, { success: false, message: 'Student not found' });
        }
        if (!body?.password) {
            return makeMockResponse(400, { success: false, message: 'New password is required' });
        }
        student.password = body.password;
        writeMockDb(db);
        return makeMockResponse(200, { success: true, message: 'Password reset successfully (demo mode)' });
    }

    // Placement drives
    if (path === '/admin/drives' && method === 'POST') {
        const id = `D${(db.placementDrives || []).length + 1}`;
        const drive = {
            id,
            companyName: body?.companyName || '',
            jobRole: body?.jobRole || '',
            driveDate: body?.driveDate || null,
            minCgpa: typeof body?.minCgpa === 'number' ? body.minCgpa : null,
            minInternships: typeof body?.minInternships === 'number' ? body.minInternships : null,
            requiredSkills: Array.isArray(body?.requiredSkills) ? body.requiredSkills : [],
            eligibleDepartments: Array.isArray(body?.eligibleDepartments) ? body.eligibleDepartments : []
        };
        db.placementDrives = db.placementDrives || [];
        db.placementDrives.push(drive);
        writeMockDb(db);
        return makeMockResponse(200, drive);
    }

    if (path === '/admin/drives' && method === 'GET') {
        return makeMockResponse(200, db.placementDrives || []);
    }

    if (path === '/admin/drives/upcoming' && method === 'GET') {
        const today = new Date();
        const threshold = new Date();
        threshold.setDate(threshold.getDate() + 30);
        const upcoming = (db.placementDrives || []).filter(d => {
            if (!d.driveDate) return false;
            const dDate = new Date(d.driveDate);
            return dDate >= today && dDate <= threshold;
        });
        return makeMockResponse(200, upcoming);
    }

    const driveEligibleMatch = path.match(/^\/admin\/drives\/([^/]+)\/eligible-students$/);
    if (method === 'GET' && driveEligibleMatch) {
        const id = decodeURIComponent(driveEligibleMatch[1]);
        const drive = (db.placementDrives || []).find(d => d.id === id);
        if (!drive) {
            return makeMockResponse(404, []);
        }
        const students = Object.values(db.students || {});
        const eligible = students.filter(student => {
            const skillsCount = Array.isArray(student.skills?.technicalSkills) ? student.skills.technicalSkills.length : 0;
            const internshipsCount = Array.isArray(student.internships) ? student.internships.length : 0;
            const cgpa = typeof student.cgpa === 'number' ? student.cgpa : null;

            if (typeof drive.minCgpa === 'number' && (cgpa === null || cgpa < drive.minCgpa)) return false;
            if (typeof drive.minInternships === 'number' && internshipsCount < drive.minInternships) return false;
            if (Array.isArray(drive.eligibleDepartments) && drive.eligibleDepartments.length) {
                if (!student.department || !drive.eligibleDepartments.includes(student.department)) return false;
            }
            if (Array.isArray(drive.requiredSkills) && drive.requiredSkills.length) {
                const skillSet = new Set((student.skills?.technicalSkills || []).map(s => String(s).toLowerCase()));
                for (const rs of drive.requiredSkills) {
                    if (!skillSet.has(String(rs).toLowerCase())) return false;
                }
            }
            return true;
        }).map(safeStudentForClient);
        return makeMockResponse(200, eligible);
    }

    return makeMockResponse(404, { message: `Mock: route not found (${method} ${path})` });
}

async function apiFetch(url, options) {
    if (USE_MOCK_API) return mockFetch(url, options);
    return fetch(url, options);
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    // Check backend connection
    checkBackendConnection();
    seedMockDataIfNeeded();
    
    // Check if user is logged in
    const storedUser = localStorage.getItem('currentUser');
    const storedRole = localStorage.getItem('currentRole');
    
    if (storedUser && storedRole) {
        currentUser = storedUser;
        currentRole = storedRole;
    }

    // Setup login form
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }

    // Setup academic form
    const academicForm = document.getElementById('academicForm');
    if (academicForm) {
        academicForm.addEventListener('submit', handleAcademicSubmit);
    }

    // Setup skills form
    const skillsForm = document.getElementById('skillsForm');
    if (skillsForm) {
        skillsForm.addEventListener('submit', handleSkillsSubmit);
    }

    // Setup internship form
    const internshipForm = document.getElementById('internshipForm');
    if (internshipForm) {
        internshipForm.addEventListener('submit', handleInternshipSubmit);
    }

    // Setup placement form
    const placementForm = document.getElementById('placementForm');
    if (placementForm) {
        placementForm.addEventListener('submit', handlePlacementSubmit);
    }
});

// Login Handler
async function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value.trim();
    const role = document.getElementById('role').value;
    const errorDiv = document.getElementById('errorMessage');

    try {
        const response = await apiFetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password, role })
        });

        const data = await response.json();

        if (response.ok) {
            currentUser = email;
            currentRole = role;
            localStorage.setItem('currentUser', email);
            localStorage.setItem('currentRole', role);
            
            if (role === 'student') {
                window.location.href = 'student-dashboard.html';
            } else if (role === 'admin') {
                window.location.href = 'admin-dashboard.html';
            }
        } else {
            // show server-provided message and status for easier debugging
            errorDiv.textContent = (data && data.message) ? `${data.message}` : `Login failed (status ${response.status})`;
            errorDiv.classList.add('show');
            console.warn('Login failed response:', response.status, data);
        }
    } catch (error) {
        errorDiv.innerHTML = `
            <strong>Connection Error!</strong><br>
            Cannot connect to backend server at ${API_BASE_URL}<br>
            Make sure the Spring Boot server is running on port 8081
        `;
        errorDiv.classList.add('show');
        console.error('Login error:', error);
    }
}

// Logout Handler
function logout() {
    localStorage.removeItem('currentUser');
    localStorage.removeItem('currentRole');
    currentUser = null;
    currentRole = null;
    window.location.href = 'index.html';
}

// Load Dashboard Data
async function loadDashboardData() {
    if (!currentUser) {
        window.location.href = 'index.html';
        return;
    }

    try {
        const response = await apiFetch(`${API_BASE_URL}/students/${currentUser}`);
        const student = await response.json();

        if (response.ok) {
            document.getElementById('studentName').textContent = student.name || currentUser;
            document.getElementById('cgpaDisplay').textContent = student.cgpa || '-';
            document.getElementById('skillsCount').textContent = 
                student.skills?.technicalSkills?.length || 0;
            document.getElementById('internshipCount').textContent = 
                student.internships?.length || 0;
            document.getElementById('placementStatus').textContent = 
                student.placementDetails?.placementStatus || 'Not Placed';
        }
    } catch (error) {
        console.error('Error loading dashboard:', error);
    }
}

// Load student insights (feedback, badges, roadmap, performance chart, eligible drives)
async function loadStudentInsights() {
    if (!currentUser) return;
    try {
        const response = await apiFetch(`${API_BASE_URL}/students/${currentUser}/insights`);
        const data = await response.json();
        if (!response.ok) return;

        const feedbackEl = document.getElementById('feedbackText');
        if (feedbackEl) {
            feedbackEl.textContent = data.feedback || 'No feedback available yet.';
        }

        const badgesContainer = document.getElementById('badgesContainer');
        if (badgesContainer) {
            badgesContainer.innerHTML = '';
            (data.badges || []).forEach(label => {
                const span = document.createElement('span');
                span.className = 'badge-pill';
                span.textContent = label;
                badgesContainer.appendChild(span);
            });
            if (!data.badges || data.badges.length === 0) {
                badgesContainer.innerHTML = '<span style="font-size:12px;color:#6b7280;">No badges yet. Keep progressing to unlock achievements.</span>';
            }
        }

        const roadmapList = document.getElementById('roadmapList');
        if (roadmapList) {
            roadmapList.innerHTML = (data.roadmap || []).map(week => `
                <div class="data-item">
                    <h4>Week ${week.week}</h4>
                    <ul style="margin-top:6px;padding-left:18px;">
                        ${(week.goals || []).map(g => `<li>${g}</li>`).join('')}
                    </ul>
                </div>
            `).join('');
        }

        const drivesList = document.getElementById('eligibleDrivesList');
        if (drivesList) {
            const drives = data.eligibleDrives || [];
            if (drives.length === 0) {
                drivesList.innerHTML = '<p>No upcoming eligible drives in the next 30 days.</p>';
            } else {
                drivesList.innerHTML = drives.map(d => `
                    <div class="data-item">
                        <h4>${d.companyName} - ${d.jobRole || ''}</h4>
                        <p><strong>Date:</strong> ${d.driveDate || 'TBD'}</p>
                        <p><strong>Min CGPA:</strong> ${d.minCgpa ?? '—'} | <strong>Min Internships:</strong> ${d.minInternships ?? '—'}</p>
                        <p><strong>Required Skills:</strong> ${(d.requiredSkills || []).join(', ') || '—'}</p>
                        <p><strong>Eligible Departments:</strong> ${(d.eligibleDepartments || []).join(', ') || 'All'}</p>
                    </div>
                `).join('');
            }
        }

        const perf = data.performance || {};
        renderStudentPerformanceChart(perf);
    } catch (error) {
        console.error('Error loading insights:', error);
    }
}

let studentPerformanceChart;
function renderStudentPerformanceChart(perf) {
    const ctx = document.getElementById('studentPerformanceChart');
    if (!ctx || typeof Chart === 'undefined') return;
    const history = Array.isArray(perf.cgpaHistory) ? perf.cgpaHistory : [];
    const labels = history.map(p => `S${p.semester}`);
    const cgpaValues = history.map(p => p.cgpa);

    if (studentPerformanceChart) {
        studentPerformanceChart.destroy();
    }

    // Render CGPA history as a Bar chart (one bar per semester)
    studentPerformanceChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels,
            datasets: [
                {
                    label: 'CGPA',
                    data: cgpaValues,
                    backgroundColor: 'rgba(37,99,235,0.85)',
                    borderColor: '#2563eb',
                    borderWidth: 1
                }
            ]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { display: true }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    max: 10,
                    title: { display: true, text: 'CGPA' }
                }
            }
        }
    });
}

// Academic Form Handler
async function handleAcademicSubmit(e) {
    e.preventDefault();
    // Academic must be updated by admin only
    const messageDiv = document.getElementById('message');
    showMessage(messageDiv, 'Academic details can only be updated by Admin.', 'error');
    return;
}

// Academic Form Handler (disabled for students by design)
async function handleAcademicSubmit_DISABLED(e) {
    e.preventDefault();
    const department = document.getElementById('department').value;
    const year = document.getElementById('year').value;
    const cgpa = document.getElementById('cgpa').value;
    const messageDiv = document.getElementById('message');

    try {
        const response = await apiFetch(`${API_BASE_URL}/students/${currentUser}/academic`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ department, year, cgpa: parseFloat(cgpa) })
        });

        const data = await response.json();

        if (response.ok) {
            showMessage(messageDiv, 'Academic details updated successfully!', 'success');
        } else {
            showMessage(messageDiv, data.message || 'Failed to update academic details', 'error');
        }
    } catch (error) {
        showMessage(messageDiv, 'Error connecting to server', 'error');
        console.error('Academic update error:', error);
    }
}

// Load Academic Data
async function loadAcademicData() {
    if (!currentUser) {
        window.location.href = 'index.html';
        return;
    }

    try {
        const response = await apiFetch(`${API_BASE_URL}/students/${currentUser}`);
        const student = await response.json();

        if (response.ok) {
            document.getElementById('department').value = student.department || '';
            document.getElementById('year').value = student.year || '';
            document.getElementById('cgpa').value = student.cgpa || '';
        }
    } catch (error) {
        console.error('Error loading academic data:', error);
    }
}

// Skills Form Handler
async function handleSkillsSubmit(e) {
    e.preventDefault();
    const technicalSkills = document.getElementById('technicalSkills').value.split(',').map(s => s.trim()).filter(s => s);
    const certifications = document.getElementById('certifications').value.split(',').map(s => s.trim()).filter(s => s);
    const projects = document.getElementById('projects').value.split(',').map(s => s.trim()).filter(s => s);
    const messageDiv = document.getElementById('message');

    try {
        const response = await apiFetch(`${API_BASE_URL}/students/${currentUser}/skills`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ technicalSkills, certifications, projects })
        });

        const data = await response.json();

        if (response.ok) {
            showMessage(messageDiv, 'Skills submitted for admin approval!', 'success');
            loadSkillsData();
        } else {
            showMessage(messageDiv, data.message || 'Failed to update skills', 'error');
        }
    } catch (error) {
        showMessage(messageDiv, 'Error connecting to server', 'error');
        console.error('Skills update error:', error);
    }
}

// Load Skills Data
async function loadSkillsData() {
    if (!currentUser) {
        window.location.href = 'index.html';
        return;
    }

    try {
        const response = await apiFetch(`${API_BASE_URL}/students/${currentUser}`);
        const student = await response.json();

        if (response.ok) {
            const statusDiv = document.getElementById('skillsStatus');
            const approvedView = document.getElementById('approvedSkillsView');

            // Approved skills view
            const approved = student.skills || null;
            if (approvedView) {
                if (approved) {
                    approvedView.innerHTML = `
                        <div class="data-item">
                            <h4>Technical Skills</h4>
                            <p>${(approved.technicalSkills || []).join(', ') || '—'}</p>
                            <h4 style="margin-top:12px;">Certifications</h4>
                            <p>${(approved.certifications || []).join(', ') || '—'}</p>
                            <h4 style="margin-top:12px;">Projects</h4>
                            <p>${(approved.projects || []).join(', ') || '—'}</p>
                        </div>
                    `;
                } else {
                    approvedView.innerHTML = '<p>No approved skills yet.</p>';
                }
            }

            // Request status (pending/rejected/approved)
            const req = student.skillsRequest || null;
            if (statusDiv) {
                if (!req) {
                    statusDiv.style.display = 'block';
                    statusDiv.innerHTML = '<strong>Status:</strong> No submission yet. Submit your skills for admin approval.';
                } else if (String(req.status).toUpperCase() === 'PENDING') {
                    statusDiv.style.display = 'block';
                    statusDiv.innerHTML = '<strong>Status:</strong> Pending admin approval.';
                } else if (String(req.status).toUpperCase() === 'REJECTED') {
                    statusDiv.style.display = 'block';
                    statusDiv.innerHTML = `<strong>Status:</strong> Rejected. ${req.rejectionReason ? `<br><strong>Reason:</strong> ${req.rejectionReason}` : ''}`;
                } else if (String(req.status).toUpperCase() === 'APPROVED') {
                    statusDiv.style.display = 'block';
                    statusDiv.innerHTML = '<strong>Status:</strong> Approved.';
                } else {
                    statusDiv.style.display = 'none';
                    statusDiv.innerHTML = '';
                }
            }

            // Prefill the form with latest submitted (if pending/rejected) else approved
            const prefill = (req && req.skills) ? req.skills : approved;
            document.getElementById('technicalSkills').value =
                prefill?.technicalSkills?.join(', ') || '';
            document.getElementById('certifications').value =
                prefill?.certifications?.join(', ') || '';
            document.getElementById('projects').value =
                prefill?.projects?.join(', ') || '';
        }
    } catch (error) {
        console.error('Error loading skills data:', error);
    }
}

async function loadPendingSkills() {
    try {
        const response = await apiFetch(`${API_BASE_URL}/admin/skills/pending`);
        const students = await response.json();
        const listDiv = document.getElementById('pendingSkillsList');
        if (!listDiv) return;

        if (response.ok && Array.isArray(students) && students.length > 0) {
            listDiv.innerHTML = students.map(s => {
                const req = s.skillsRequest;
                const skills = req?.skills || {};
                const email = s.email;
                return `
                    <div class="data-item">
                        <h4>${s.name || email}</h4>
                        <p><strong>Email:</strong> ${email}</p>
                        <p><strong>Submitted Skills:</strong> ${(skills.technicalSkills || []).join(', ') || '—'}</p>
                        <p><strong>Certifications:</strong> ${(skills.certifications || []).join(', ') || '—'}</p>
                        <p><strong>Projects:</strong> ${(skills.projects || []).join(', ') || '—'}</p>
                        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px;">
                            <button class="btn-primary" style="width:auto;padding:10px 16px;" onclick="approveSkills('${email}')">Approve</button>
                            <button class="btn-secondary" style="background:#c0392b;width:auto;padding:10px 16px;" onclick="rejectSkillsPrompt('${email}')">Reject</button>
                        </div>
                    </div>
                `;
            }).join('');
        } else {
            listDiv.innerHTML = '<p>No pending skill submissions.</p>';
        }
    } catch (error) {
        console.error('Error loading pending skills:', error);
    }
}

async function approveSkills(email) {
    try {
        const response = await apiFetch(`${API_BASE_URL}/admin/students/${encodeURIComponent(email)}/skills/approve`, {
            method: 'PUT'
        });
        const data = await response.json();
        alert(data.message || (response.ok ? 'Approved' : 'Failed'));
        loadPendingSkills();
    } catch (e) {
        console.error(e);
        alert('Error approving skills');
    }
}

function rejectSkillsPrompt(email) {
    const reason = prompt('Enter rejection reason (optional):', 'Incomplete proof / invalid certificate');
    rejectSkills(email, reason);
}

async function rejectSkills(email, reason) {
    try {
        const response = await apiFetch(`${API_BASE_URL}/admin/students/${encodeURIComponent(email)}/skills/reject`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ reason: reason || 'Rejected by admin' })
        });
        const data = await response.json();
        alert(data.message || (response.ok ? 'Rejected' : 'Failed'));
        loadPendingSkills();
    } catch (e) {
        console.error(e);
        alert('Error rejecting skills');
    }
}

// Internship Form Handler
async function handleInternshipSubmit(e) {
    e.preventDefault();
    const companyName = document.getElementById('companyName').value;
    const role = document.getElementById('role').value;
    const duration = document.getElementById('duration').value;
    const status = document.getElementById('status').value;
    const messageDiv = document.getElementById('message');

    try {
        const response = await apiFetch(`${API_BASE_URL}/students/${currentUser}/internships`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ companyName, role, duration: parseInt(duration), status })
        });

        const data = await response.json();

        if (response.ok) {
            showMessage(messageDiv, 'Internship added successfully!', 'success');
            document.getElementById('internshipForm').reset();
            loadInternships();
        } else {
            showMessage(messageDiv, data.message || 'Failed to add internship', 'error');
        }
    } catch (error) {
        showMessage(messageDiv, 'Error connecting to server', 'error');
        console.error('Internship add error:', error);
    }
}

// Load Internships
async function loadInternships() {
    if (!currentUser) {
        window.location.href = 'index.html';
        return;
    }

    try {
        const response = await apiFetch(`${API_BASE_URL}/students/${currentUser}`);
        const student = await response.json();
        const listDiv = document.getElementById('internshipList');

        if (response.ok && student.internships && student.internships.length > 0) {
            listDiv.innerHTML = student.internships.map((internship, index) => `
                <div class="data-item">
                    <h4>${internship.companyName}</h4>
                    <p><strong>Role:</strong> ${internship.role}</p>
                    <p><strong>Duration:</strong> ${internship.duration} months</p>
                    <p><strong>Status:</strong> ${internship.status}</p>
                </div>
            `).join('');
        } else {
            listDiv.innerHTML = '<p>No internships added yet.</p>';
        }
    } catch (error) {
        console.error('Error loading internships:', error);
    }
}

// Placement Form Handler
async function handlePlacementSubmit(e) {
    e.preventDefault();
    const companyName = document.getElementById('companyName').value;
    const jobRole = document.getElementById('jobRole').value;
    const packageAmount = document.getElementById('package').value;
    const placementStatus = document.getElementById('placementStatus').value;
    const messageDiv = document.getElementById('message');

    try {
        const response = await apiFetch(`${API_BASE_URL}/students/${currentUser}/placement`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ 
                companyName, 
                jobRole, 
                package: parseFloat(packageAmount), 
                placementStatus 
            })
        });

        const data = await response.json();

        if (response.ok) {
            showMessage(messageDiv, 'Placement details updated successfully!', 'success');
        } else {
            showMessage(messageDiv, data.message || 'Failed to update placement details', 'error');
        }
    } catch (error) {
        showMessage(messageDiv, 'Error connecting to server', 'error');
        console.error('Placement update error:', error);
    }
}

// Load Placement Data
async function loadPlacementData() {
    if (!currentUser) {
        window.location.href = 'index.html';
        return;
    }

    try {
        const response = await apiFetch(`${API_BASE_URL}/students/${currentUser}`);
        const student = await response.json();

        if (response.ok && student.placementDetails) {
            document.getElementById('companyName').value = student.placementDetails.companyName || '';
            document.getElementById('jobRole').value = student.placementDetails.jobRole || '';
            document.getElementById('package').value = student.placementDetails.package || '';
            document.getElementById('placementStatus').value = student.placementDetails.placementStatus || '';
        }
    } catch (error) {
        console.error('Error loading placement data:', error);
    }
}

// Admin Functions
function setupAdminForms() {
    const updateAcademicForm = document.getElementById('updateAcademicForm');
    if (updateAcademicForm) {
        updateAcademicForm.addEventListener('submit', handleAdminUpdateAcademic);
    }

    const verifyInternshipForm = document.getElementById('verifyInternshipForm');
    if (verifyInternshipForm) {
        verifyInternshipForm.addEventListener('submit', handleVerifyInternship);
    }

    const verifyPlacementForm = document.getElementById('verifyPlacementForm');
    if (verifyPlacementForm) {
        verifyPlacementForm.addEventListener('submit', handleVerifyPlacement);
    }

    const addStudentForm = document.getElementById('addStudentForm');
    if (addStudentForm) {
        addStudentForm.addEventListener('submit', handleAddStudent);
    }
}

function setupAdminAnalytics() {
    // On load, compute high-level analytics and charts from /admin/report
    generateReport();
    // Also refresh pending skills count
    (async () => {
        try {
            const resp = await apiFetch(`${API_BASE_URL}/admin/skills/pending`);
            const data = await resp.json();
            const count = Array.isArray(data) ? data.length : 0;
            const el = document.getElementById('adminPendingSkills');
            if (el) el.textContent = count;
        } catch (e) {
            console.warn('Failed to load pending skills count', e);
        }
    })();
}

async function loadAllStudents() {
    try {
        const response = await apiFetch(`${API_BASE_URL}/admin/students`);
        const students = await response.json();
        const listDiv = document.getElementById('studentsList');

        if (response.ok && students.length > 0) {
            listDiv.innerHTML = students.map(student => `
                <div class="data-item">
                    <h4>${student.name || student.email}</h4>
                    <p><strong>Email:</strong> ${student.email}</p>
                    <p><strong>Department:</strong> ${student.department || 'N/A'}</p>
                    <p><strong>CGPA:</strong> ${student.cgpa || 'N/A'}</p>
                    <p><strong>Year:</strong> ${student.year || 'N/A'}</p>
                </div>
            `).join('');
        } else {
            listDiv.innerHTML = '<p>No students found.</p>';
        }
    } catch (error) {
        console.error('Error loading students:', error);
    }
}

async function handleAdminUpdateAcademic(e) {
    e.preventDefault();
    const studentEmail = document.getElementById('studentEmail').value;
    const department = document.getElementById('department').value;
    const year = document.getElementById('year').value;
    const cgpa = document.getElementById('cgpa').value;
    const messageDiv = document.getElementById('academicMessage');

    try {
        const response = await apiFetch(`${API_BASE_URL}/admin/students/${studentEmail}/academic`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ department, year, cgpa: parseFloat(cgpa) })
        });

        const data = await response.json();

        if (response.ok) {
            showMessage(messageDiv, 'Academic record updated successfully!', 'success');
        } else {
            showMessage(messageDiv, data.message || 'Failed to update academic record', 'error');
        }
    } catch (error) {
        showMessage(messageDiv, 'Error connecting to server', 'error');
        console.error('Admin academic update error:', error);
    }
}

async function handleVerifyInternship(e) {
    e.preventDefault();
    const studentEmail = document.getElementById('verifyStudentEmail').value;
    const internshipIndex = parseInt(document.getElementById('internshipIndex').value);
    const messageDiv = document.getElementById('internshipMessage');

    try {
        const response = await apiFetch(`${API_BASE_URL}/admin/students/${studentEmail}/internships/${internshipIndex}/verify`, {
            method: 'PUT'
        });

        const data = await response.json();

        if (response.ok) {
            showMessage(messageDiv, 'Internship verified successfully!', 'success');
        } else {
            showMessage(messageDiv, data.message || 'Failed to verify internship', 'error');
        }
    } catch (error) {
        showMessage(messageDiv, 'Error connecting to server', 'error');
        console.error('Verify internship error:', error);
    }
}

async function handleVerifyPlacement(e) {
    e.preventDefault();
    const studentEmail = document.getElementById('verifyPlacementEmail').value;
    const messageDiv = document.getElementById('placementMessage');

    try {
        const response = await apiFetch(`${API_BASE_URL}/admin/students/${studentEmail}/placement/verify`, {
            method: 'PUT'
        });

        const data = await response.json();

        if (response.ok) {
            showMessage(messageDiv, 'Placement verified successfully!', 'success');
        } else {
            showMessage(messageDiv, data.message || 'Failed to verify placement', 'error');
        }
    } catch (error) {
        showMessage(messageDiv, 'Error connecting to server', 'error');
        console.error('Verify placement error:', error);
    }
}

async function generateReport() {
    try {
        const response = await apiFetch(`${API_BASE_URL}/admin/report`);
        const report = await response.json();
        const reportDiv = document.getElementById('reportOutput');

        if (response.ok) {
            if (reportDiv) {
                reportDiv.textContent = JSON.stringify(report, null, 2);
            }

            const totalEl = document.getElementById('adminTotalStudents');
            if (totalEl) totalEl.textContent = report.totalStudents ?? '—';
            const placedEl = document.getElementById('adminPlacedStudents');
            if (placedEl) placedEl.textContent = report.placedStudents ?? '—';
            const avgCgpaEl = document.getElementById('adminAvgCgpa');
            if (avgCgpaEl) avgCgpaEl.textContent = (report.averageCgpa ?? 0).toFixed(2);

            renderAdminCharts(report);
        } else {
            reportDiv.textContent = 'Failed to generate report';
        }
    } catch (error) {
        console.error('Error generating report:', error);
        document.getElementById('reportOutput').textContent = 'Error generating report';
    }
}

let deptStudentsChart;
let deptPlacementChart;
function renderAdminCharts(report) {
    if (typeof Chart === 'undefined') return;
    const ctxStudents = document.getElementById('deptStudentsChart');
    const ctxPlacement = document.getElementById('deptPlacementChart');
    if (!ctxStudents || !ctxPlacement) return;

    const counts = report.departmentCounts || {};
    const placements = report.departmentPlacementPercentages || {};
    const labels = ['AIDS', 'IT', 'CSE', 'ECE'];
    const countValues = labels.map(d => counts[d] || 0);
    const placementValues = labels.map(d => placements[d] || 0);

    if (deptStudentsChart) deptStudentsChart.destroy();
    if (deptPlacementChart) deptPlacementChart.destroy();

    deptStudentsChart = new Chart(ctxStudents, {
        type: 'bar',
        data: {
            labels,
            datasets: [{
                label: 'Students',
                data: countValues,
                backgroundColor: '#3b82f6'
            }]
        },
        options: {
            scales: {
                y: { beginAtZero: true, title: { display: true, text: 'Number of Students' } }
            }
        }
    });

    deptPlacementChart = new Chart(ctxPlacement, {
        type: 'bar',
        data: {
            labels,
            datasets: [{
                label: 'Placement %',
                data: placementValues,
                backgroundColor: '#10b981'
            }]
        },
        options: {
            scales: {
                y: { beginAtZero: true, max: 100, title: { display: true, text: 'Placement Percentage' } }
            }
        }
    });
}

function setupPlacementDriveForms() {
    const form = document.getElementById('createDriveForm');
    if (form) {
        form.addEventListener('submit', handleCreateDrive);
    }
    loadPlacementDrives();
}

async function handleCreateDrive(e) {
    e.preventDefault();
    const companyName = document.getElementById('driveCompany').value;
    const jobRole = document.getElementById('driveRole').value;
    const driveDate = document.getElementById('driveDate').value;
    const minCgpa = parseFloat(document.getElementById('driveMinCgpa').value || '0');
    const minInternships = parseInt(document.getElementById('driveMinInternships').value || '0');
    const skills = document.getElementById('driveSkills').value.split(',').map(s => s.trim()).filter(Boolean);
    const departments = document.getElementById('driveDepartments').value.split(',').map(s => s.trim()).filter(Boolean);
    const messageDiv = document.getElementById('driveMessage');

    try {
        const response = await apiFetch(`${API_BASE_URL}/admin/drives`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                companyName,
                jobRole,
                driveDate,
                minCgpa: isNaN(minCgpa) ? null : minCgpa,
                minInternships: isNaN(minInternships) ? null : minInternships,
                requiredSkills: skills,
                eligibleDepartments: departments
            })
        });
        const data = await response.json();
        if (response.ok) {
            showMessage(messageDiv, 'Placement drive created successfully!', 'success');
            e.target.reset();
            loadPlacementDrives();
        } else {
            showMessage(messageDiv, data.message || 'Failed to create drive', 'error');
        }
    } catch (err) {
        console.error('Error creating drive', err);
        showMessage(messageDiv, 'Error connecting to server', 'error');
    }
}

async function loadPlacementDrives() {
    const listDiv = document.getElementById('drivesList');
    if (!listDiv) return;
    try {
        const response = await apiFetch(`${API_BASE_URL}/admin/drives`);
        const drives = await response.json();
        if (response.ok && Array.isArray(drives) && drives.length) {
            listDiv.innerHTML = drives.map(d => `
                <div class="data-item">
                    <h4>${d.companyName} - ${d.jobRole || ''}</h4>
                    <p><strong>Date:</strong> ${d.driveDate || 'TBD'}</p>
                    <p><strong>Min CGPA:</strong> ${d.minCgpa ?? '—'} | <strong>Min Internships:</strong> ${d.minInternships ?? '—'}</p>
                    <p><strong>Required Skills:</strong> ${(d.requiredSkills || []).join(', ') || '—'}</p>
                    <p><strong>Eligible Departments:</strong> ${(d.eligibleDepartments || []).join(', ') || 'All'}</p>
                    <button class="btn-secondary" style="margin-top:8px;" onclick="viewEligibleStudents('${d.id}')">View Eligible Students</button>
                    <div id="eligible-${d.id}" class="data-list" style="margin-top:8px;"></div>
                </div>
            `).join('');
        } else {
            listDiv.innerHTML = '<p>No placement drives created yet.</p>';
        }
    } catch (err) {
        console.error('Error loading drives', err);
    }
}

async function viewEligibleStudents(driveId) {
    const container = document.getElementById(`eligible-${driveId}`);
    if (!container) return;
    container.innerHTML = 'Loading...';
    try {
        const response = await apiFetch(`${API_BASE_URL}/admin/drives/${encodeURIComponent(driveId)}/eligible-students`);
        const students = await response.json();
        if (response.ok && Array.isArray(students) && students.length) {
            container.innerHTML = students.map(s => `
                <div class="data-item">
                    <strong>${s.name || s.email}</strong>
                    <p><strong>Email:</strong> ${s.email}</p>
                    <p><strong>Department:</strong> ${s.department || 'N/A'} | <strong>CGPA:</strong> ${s.cgpa ?? 'N/A'}</p>
                </div>
            `).join('');
        } else {
            container.innerHTML = '<p>No eligible students for this drive yet.</p>';
        }
    } catch (err) {
        console.error('Error loading eligible students', err);
        container.innerHTML = '<p>Error loading eligible students.</p>';
    }
}

async function handleAddStudent(e) {
    e.preventDefault();
    const email = document.getElementById('newStudentEmail').value;
    const name = document.getElementById('newStudentName').value;
    const department = document.getElementById('newStudentDepartment').value;
    const year = document.getElementById('newStudentYear').value;
    const cgpaRaw = document.getElementById('newStudentCgpa').value;
    const password = document.getElementById('newStudentPassword').value;
    const messageDiv = document.getElementById('addStudentMessage');

    const cgpa = cgpaRaw ? parseFloat(cgpaRaw) : null;

    try {
        const response = await apiFetch(`${API_BASE_URL}/admin/students`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email,
                name,
                department,
                year,
                cgpa,
                password: password || null
            })
        });
        const data = await response.json();
        if (response.ok) {
            const generated = data.generatedPassword;
            let msg = 'Student created successfully.';
            if (generated) {
                msg += ` Share credentials: ${email} / ${generated}`;
            }
            showMessage(messageDiv, msg, 'success');
            e.target.reset();
            generateReport(); // refresh counts
            loadAllStudents();
        } else {
            showMessage(messageDiv, data.message || 'Failed to create student', 'error');
        }
    } catch (err) {
        console.error('Error adding student', err);
        showMessage(messageDiv, 'Error connecting to server', 'error');
    }
}

// Reset password handler
document.addEventListener('DOMContentLoaded', () => {
    const resetForm = document.getElementById('resetPasswordForm');
    if (resetForm) {
        resetForm.addEventListener('submit', handleResetPassword);
    }
});

async function handleResetPassword(e) {
    e.preventDefault();
    const email = document.getElementById('resetEmail').value;
    const password = document.getElementById('resetPassword').value;
    const messageDiv = document.getElementById('resetPasswordMessage');
    try {
        const response = await apiFetch(`${API_BASE_URL}/admin/students/${encodeURIComponent(email)}/password`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ password })
        });
        const data = await response.json();
        if (response.ok) {
            showMessage(messageDiv, 'Password reset successfully!', 'success');
        } else {
            showMessage(messageDiv, data.message || 'Failed to reset password', 'error');
        }
    } catch (err) {
        console.error('Error resetting password', err);
        showMessage(messageDiv, 'Error connecting to server', 'error');
    }
}

// Check Backend Connection
async function checkBackendConnection() {
    try {
        const response = await apiFetch(`${API_BASE_URL}/health`);
        if (!response.ok) {
            showBackendError();
        }
    } catch (error) {
        showBackendError();
    }
}

function showBackendError() {
    USE_MOCK_API = true;
    const errorDiv = document.getElementById('errorMessage');
    if (errorDiv) {
        errorDiv.innerHTML = `
            <strong>Demo Mode Enabled (No DB)</strong><br>
            Backend/MongoDB not detected, so the website is running with <b>localStorage mock data</b>.<br><br>
            <b>Student login:</b> <code>student@test.com</code> / <code>test123</code><br>
            <b>Admin login:</b> <code>admin@test.com</code> / <code>admin123</code><br><br>
            If you want real DB mode later, start backend and refresh:
            <code>cd backend</code> → <code>mvn spring-boot:run</code>
        `;
        errorDiv.classList.add('show');
        errorDiv.style.background = '#fff3cd';
        errorDiv.style.color = '#856404';
        errorDiv.style.border = '1px solid #ffeaa7';
    }
}

// Utility Functions
function showMessage(element, message, type) {
    element.textContent = message;
    element.className = `message ${type}`;
    setTimeout(() => {
        element.className = 'message';
        element.textContent = '';
    }, 5000);
}
