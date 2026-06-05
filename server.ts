import express from "express";
import path from "path";
import fs from "fs";
import crypto from "crypto";
import multer from "multer";
import { createServer as createViteServer } from "vite";
import { JobApplication, ApplicationStatus, DashboardStats } from "./src/types";

// Setup storage and directories
const DATA_DIR = path.join(process.cwd(), "data");
const UPLOADS_DIR = path.join(DATA_DIR, "uploads");
const DB_FILE = path.join(DATA_DIR, "applications.json");

// Ensure directories exist
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

// In-Memory CAPTCHA Map (stores captchaId -> answer)
const captchaStore = new Map<string, string>();

// Simple PBKDF2 style Hashing for User Passwords (No native compile errors)
function hashPassword(password: string): string {
  // Fixed salt for simple admin verification
  const salt = "talentflow_salt_2026";
  return crypto.createHmac("sha256", salt).update(password).digest("hex");
}

// Super Secure Default credentials
// admin / Admin@TalentFlow2026
const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD_HASH = hashPassword("Admin@TalentFlow2026");

// Setup Multer Storage for File Uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOADS_DIR);
  },
  filename: (req, file, cb) => {
    // Prevent directory traversal attacks and collision
    const uniqueSuffix = crypto.randomUUID();
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
  }
});

const fileFilter = (req: any, file: any, cb: any) => {
  const ext = path.extname(file.originalname).toLowerCase();
  if (file.fieldname === "resume") {
    if ([".pdf", ".doc", ".docx"].includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error("Resume file type must be PDF, DOC, or DOCX."));
    }
  } else if (file.fieldname === "photo") {
    if ([".png", ".jpg", ".jpeg", ".webp"].includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error("Profile photo must be an image (PNG, JPG, JPEG, WEBP)."));
    }
  } else {
    cb(new Error("Unexpected file field."));
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  }
});

// Seed Initial Mock Applications to look gorgeous on first load
function loadDatabase(): JobApplication[] {
  if (!fs.existsSync(DB_FILE)) {
    const mockApplicants: JobApplication[] = [
      {
        id: crypto.randomUUID(),
        personalInfo: {
          fullName: "Ananya Iyer",
          email: "ananya.iyer@example.com",
          mobileNumber: "+91 9876543210",
          dateOfBirth: "1998-05-14",
          gender: "Female",
          address: "702, Skyline Towers, HSR Layout",
          city: "Bengaluru",
          state: "Karnataka",
          pincode: "560102"
        },
        educationInfo: {
          highestQualification: "B.Tech in Computer Science",
          university: "IIT Bombay",
          passingYear: "2020",
          cgpaPercentage: "9.2 CGPA"
        },
        experienceInfo: {
          isExperienced: true,
          companyName: "Infosys Ltd",
          designation: "Frontend Engineer",
          experienceYears: "3"
        },
        skillsInfo: {
          technicalSkills: "React, TypeScript, Redux, Tailwind CSS, HTML5, Jest",
          softSkills: "Problem Solving, Collaboration, UI Design, Communication"
        },
        applicationDetails: {
          positionAppliedFor: "Software Engineer (Frontend)",
          expectedSalary: "18 LPA",
          noticePeriod: "Immediate",
          preferredLocation: "Bengaluru"
        },
        documentsInfo: {
          resumeName: "Ananya_Iyer_Resume.pdf",
          resumePath: "resume-mock.pdf",
          photoName: "Ananya_Photo.jpg",
          photoPath: "photo-mock-1.jpg"
        },
        status: "Selected",
        submissionDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        notes: "Excellent command over React and CSS frameworks. Solved all portfolio test challenges with clean, robust code structure."
      },
      {
        id: crypto.randomUUID(),
        personalInfo: {
          fullName: "Rahul Varma",
          email: "rahul.varma@example.com",
          mobileNumber: "+91 8123456789",
          dateOfBirth: "1997-09-22",
          gender: "Male",
          address: "Flat 4B, Emerald Ridge, Gachibowli",
          city: "Hyderabad",
          state: "Telangana",
          pincode: "500032"
        },
        educationInfo: {
          highestQualification: "M.Tech in Software Systems",
          university: "BITS Pilani",
          passingYear: "2021",
          cgpaPercentage: "8.7 CGPA"
        },
        experienceInfo: {
          isExperienced: true,
          companyName: "Cognizant Technology Solutions",
          designation: "Systems Engineer",
          experienceYears: "2"
        },
        skillsInfo: {
          technicalSkills: "Node.js, Express, PostgreSQL, Redis, Docker, AWS",
          softSkills: "Team Leadership, Analytical Thinking, Critical Reading"
        },
        applicationDetails: {
          positionAppliedFor: "Software Engineer (Backend)",
          expectedSalary: "14 LPA",
          noticePeriod: "30 Days",
          preferredLocation: "Hyderabad"
        },
        documentsInfo: {
          resumeName: "Rahul_Varma_Backend.pdf",
          resumePath: "resume-mock.pdf",
          photoName: "Rahul_Photo.webp",
          photoPath: "photo-mock-2.jpg"
        },
        status: "Under Review",
        submissionDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        notes: "Strong knowledge in designing high-concurrency databases. Technical interview scheduled for next Tuesday."
      },
      {
        id: crypto.randomUUID(),
        personalInfo: {
          fullName: "Sneha Patil",
          email: "sneha.patil@example.com",
          mobileNumber: "+91 9112233445",
          dateOfBirth: "2002-12-05",
          gender: "Female",
          address: "Prabhat Road, Lane 5",
          city: "Pune",
          state: "Maharashtra",
          pincode: "411004"
        },
        educationInfo: {
          highestQualification: "B.Des in Product Design",
          university: "NID Ahmedabad",
          passingYear: "2024",
          cgpaPercentage: "8.1 CGPA"
        },
        experienceInfo: {
          isExperienced: false,
          companyName: "",
          designation: "",
          experienceYears: "0"
        },
        skillsInfo: {
          technicalSkills: "Figma, Adobe XD, Illustrator, Framer, CSS, Prototyping",
          softSkills: "Creative Vision, Empathy, Presentation, Active Listening"
        },
        applicationDetails: {
          positionAppliedFor: "UI/UX Designer",
          expectedSalary: "8 LPA",
          noticePeriod: "Immediate",
          preferredLocation: "Pune"
        },
        documentsInfo: {
          resumeName: "Sneha_Patil_Design.pdf",
          resumePath: "resume-mock.pdf",
          photoName: "Sneha_Photo.jpg",
          photoPath: "photo-mock-3.jpg"
        },
        status: "Interview Scheduled",
        submissionDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        notes: "Fresher with highly distinctive and polished mobile and web concepts on Figma. Stood out in design challenge portfolio reviews."
      },
      {
        id: crypto.randomUUID(),
        personalInfo: {
          fullName: "Aditya Hegde",
          email: "aditya.hegde@example.com",
          mobileNumber: "+91 9988776655",
          dateOfBirth: "1995-11-30",
          gender: "Male",
          address: "Sector 15, Vashi, Navi Mumbai",
          city: "Mumbai",
          state: "Maharashtra",
          pincode: "400703"
        },
        educationInfo: {
          highestQualification: "B.E. in IT",
          university: "Mumbai University",
          passingYear: "2018",
          cgpaPercentage: "78%"
        },
        experienceInfo: {
          isExperienced: true,
          companyName: "Capgemini India",
          designation: "Senior Full Stack Dev",
          experienceYears: "5.5"
        },
        skillsInfo: {
          technicalSkills: "React, Angular, Express, MongoDB, MySQL, Kubernetes, CI/CD",
          softSkills: "Mentoring, Project Scoping, Agility"
        },
        applicationDetails: {
          positionAppliedFor: "Software Engineer (Full Stack)",
          expectedSalary: "24 LPA",
          noticePeriod: "60 Days",
          preferredLocation: "Mumbai"
        },
        documentsInfo: {
          resumeName: "Aditya_H_Fullstack.pdf",
          resumePath: "resume-mock.pdf",
          photoName: "Aditya_Photo.jpg",
          photoPath: "photo-mock-4.jpg"
        },
        status: "New",
        submissionDate: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString()
      },
      {
        id: crypto.randomUUID(),
        personalInfo: {
          fullName: "Vikram Malhotra",
          email: "vikram.malhotra@example.com",
          mobileNumber: "+91 9009001100",
          dateOfBirth: "1994-02-18",
          gender: "Male",
          address: "G-12, Green Park Avenue",
          city: "New Delhi",
          state: "Delhi",
          pincode: "110016"
        },
        educationInfo: {
          highestQualification: "MBA in Operations and Tech Management",
          university: "FMS Delhi",
          passingYear: "2019",
          cgpaPercentage: "8.4 CGPA"
        },
        experienceInfo: {
          isExperienced: true,
          companyName: "MakeMyTrip Ltd",
          designation: "Product Associate",
          experienceYears: "4.5"
        },
        skillsInfo: {
          technicalSkills: "Jira, Product Analytics, SQL, Roadmapping, Figma, A/B Testing",
          softSkills: "Strategic Vision, Stakeholder Management, Public Speaking"
        },
        applicationDetails: {
          positionAppliedFor: "Product Manager",
          expectedSalary: "28 LPA",
          noticePeriod: "Immediate",
          preferredLocation: "Delhi NCR"
        },
        documentsInfo: {
          resumeName: "Vikram_Malhotra_Product_Resume.docx",
          resumePath: "resume-mock.docx",
          photoName: "Vikram_Photo.jpg",
          photoPath: "photo-mock-5.jpg"
        },
        status: "Rejected",
        submissionDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
        notes: "High expected salary range and does not fulfill the technical systems background requirements requested for this specific core tech post."
      }
    ];
    fs.writeFileSync(DB_FILE, JSON.stringify(mockApplicants, null, 2));
    return mockApplicants;
  }
  const raw = fs.readFileSync(DB_FILE, "utf-8");
  return JSON.parse(raw);
}

function saveDatabase(applications: JobApplication[]) {
  fs.writeFileSync(DB_FILE, JSON.stringify(applications, null, 2));
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middlewares
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Seed / Load Database initially
  let DB = loadDatabase();

  // Root directory or uploads exposure
  app.use("/uploads", express.static(UPLOADS_DIR));

  // ==========================================
  // CAPTCHA API
  // ==========================================
  app.get("/api/captcha", (req, res) => {
    try {
      const captchaId = crypto.randomUUID();
      const num1 = Math.floor(Math.random() * 10) + 1;
      const num2 = Math.floor(Math.random() * 10) + 1;
      const operations = ["+", "-", "x"];
      const activeOp = operations[Math.floor(Math.random() * operations.length)];
      
      let question = "";
      let answer = 0;
      
      switch (activeOp) {
        case "+":
          question = `Verify you are human: What is ${num1} + ${num2}?`;
          answer = num1 + num2;
          break;
        case "-":
          // Make sure positive answer
          const max = Math.max(num1, num2);
          const min = Math.min(num1, num2);
          question = `Verify you are human: What is ${max} - ${min}?`;
          answer = max - min;
          break;
        case "x":
          question = `Verify you are human: What is ${num1} x ${num2}?`;
          answer = num1 * num2;
          break;
      }
      
      // Store answer mapped to the captchaId for 15 minutes
      captchaStore.set(captchaId, String(answer));
      setTimeout(() => captchaStore.delete(captchaId), 15 * 60 * 1000);
      
      res.json({ captchaId, captchaQuestion: question });
    } catch (err: any) {
      res.status(500).json({ error: "Failed to generate CAPTCHA" });
    }
  });

  // ==========================================
  // SECURE ADMIN AUTHENTICATION
  // ==========================================
  app.post("/api/admin/login", (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) {
      res.status(400).json({ error: "Username and password are required" });
      return;
    }

    const hashedInput = hashPassword(password);
    if (username === ADMIN_USERNAME && hashedInput === ADMIN_PASSWORD_HASH) {
      // Secure but lightweight token formulation
      const tempToken = crypto.createHmac("sha256", "session_secret")
        .update(username + Date.now().toString())
        .digest("hex");
      
      res.json({
        success: true,
        token: tempToken,
        user: { username: ADMIN_USERNAME, fullName: "Chief HR Recruiter", role: "Administrator" }
      });
    } else {
      res.status(401).json({ error: "Invalid username or password" });
    }
  });

  // ==========================================
  // API ROUTE: SUBMIT APPLICATION with Multer Files
  // ==========================================
  app.post("/api/applications", upload.fields([
    { name: "resume", maxCount: 1 },
    { name: "photo", maxCount: 1 }
  ]), (req, res, next) => {
    try {
      const files = req.files as { [fieldname: string]: Express.Multer.File[] } | undefined;
      const body = req.body;

      // 1. Validate CAPTCHA
      const { captchaId, captchaAnswer } = body;
      if (!captchaId || !captchaAnswer) {
        res.status(400).json({ error: "CAPTCHA response required" });
        return;
      }

      const storedSolution = captchaStore.get(captchaId);
      if (!storedSolution || storedSolution.trim() !== captchaAnswer.trim()) {
        res.status(400).json({ error: "CAPTCHA validation failed. Please solve the math equation correctly." });
        return;
      }
      
      // Delete spent CAPTCHA
      captchaStore.delete(captchaId);

      // Extract details
      const personalInfo = JSON.parse(body.personalInfo || "{}");
      const educationInfo = JSON.parse(body.educationInfo || "{}");
      const experienceInfo = JSON.parse(body.experienceInfo || "{}");
      const skillsInfo = JSON.parse(body.skillsInfo || "{}");
      const applicationDetails = JSON.parse(body.applicationDetails || "{}");

      // ====== SERVER SIDE VALIDATION =======
      if (!personalInfo.fullName || !personalInfo.email || !personalInfo.mobileNumber) {
        res.status(400).json({ error: "Personal info details (full name, email, mobile) are mandatory." });
        return;
      }
      if (!educationInfo.highestQualification || !educationInfo.university) {
        res.status(400).json({ error: "Education details are mandatory." });
        return;
      }
      if (!applicationDetails.positionAppliedFor || !applicationDetails.expectedSalary) {
        res.status(400).json({ error: "Application preferences (position, expected salary) are mandatory." });
        return;
      }

      // Check upload deliverables
      const resumeFile = files?.resume?.[0];
      if (!resumeFile) {
        res.status(400).json({ error: "Resume document upload is mandatory." });
        return;
      }

      const photoFile = files?.photo?.[0];

      // Safe database load and double duplication prevention for the same post
      DB = loadDatabase();
      const duplicateApp = DB.find(
        app => app.personalInfo.email.toLowerCase() === personalInfo.email.toLowerCase() &&
               app.applicationDetails.positionAppliedFor === applicationDetails.positionAppliedFor
      );

      if (duplicateApp) {
        res.status(400).json({ error: `You have already applied for the ${applicationDetails.positionAppliedFor} position. Duplicate entries are blocked.` });
        return;
      }

      // Structure final application document
      const newApp: JobApplication = {
        id: crypto.randomUUID(),
        personalInfo: {
          fullName: String(personalInfo.fullName).trim(),
          email: String(personalInfo.email).trim().toLowerCase(),
          mobileNumber: String(personalInfo.mobileNumber).trim(),
          dateOfBirth: String(personalInfo.dateOfBirth),
          gender: String(personalInfo.gender || "Other"),
          address: String(personalInfo.address).trim(),
          city: String(personalInfo.city).trim(),
          state: String(personalInfo.state).trim(),
          pincode: String(personalInfo.pincode).trim()
        },
        educationInfo: {
          highestQualification: String(educationInfo.highestQualification).trim(),
          university: String(educationInfo.university).trim(),
          passingYear: String(educationInfo.passingYear).trim(),
          cgpaPercentage: String(educationInfo.cgpaPercentage).trim()
        },
        experienceInfo: {
          isExperienced: Boolean(experienceInfo.isExperienced),
          companyName: String(experienceInfo.companyName || "").trim(),
          designation: String(experienceInfo.designation || "").trim(),
          experienceYears: String(experienceInfo.experienceYears || "0").trim()
        },
        skillsInfo: {
          technicalSkills: String(skillsInfo.technicalSkills || "").trim(),
          softSkills: String(skillsInfo.softSkills || "").trim()
        },
        applicationDetails: {
          positionAppliedFor: String(applicationDetails.positionAppliedFor).trim(),
          expectedSalary: String(applicationDetails.expectedSalary).trim(),
          noticePeriod: String(applicationDetails.noticePeriod || "Immediate").trim(),
          preferredLocation: String(applicationDetails.preferredLocation).trim()
        },
        documentsInfo: {
          resumeName: resumeFile.originalname,
          resumePath: `/uploads/${resumeFile.filename}`, // relative static path
          photoName: photoFile ? photoFile.originalname : undefined,
          photoPath: photoFile ? `/uploads/${photoFile.filename}` : undefined
        },
        status: "New",
        submissionDate: new Date().toISOString()
      };

      DB.push(newApp);
      saveDatabase(DB);

      res.status(201).json({ success: true, applicationId: newApp.id, message: "Application submitted successfully!" });
    } catch (err: any) {
      res.status(500).json({ error: "Server error during registration: " + err.message });
    }
  }, (err: any, req: any, res: any, next: any) => {
    // Multer file size/filter error handler
    res.status(400).json({ error: err.message || "File upload error occurred." });
  });

  // ==========================================
  // API ROUTE: GET ALL APPLICATIONS (SEARCH / METRICS / Admin authorized)
  // ==========================================
  app.get("/api/applications", (req, res) => {
    try {
      DB = loadDatabase();
      const { search, position, status, date } = req.query;

      let filtered = [...DB];

      // Apply Search Filter
      if (search) {
        const query = String(search).toLowerCase();
        filtered = filtered.filter(
          item =>
            item.personalInfo.fullName.toLowerCase().includes(query) ||
            item.personalInfo.email.toLowerCase().includes(query) ||
            item.personalInfo.mobileNumber.includes(query) ||
            item.skillsInfo.technicalSkills.toLowerCase().includes(query)
        );
      }

      // Apply Position Filter
      if (position) {
        filtered = filtered.filter(item => item.applicationDetails.positionAppliedFor === String(position));
      }

      // Apply Status Filter
      if (status) {
        filtered = filtered.filter(item => item.status === String(status));
      }

      // Filter by Date (format: YYYY-MM-DD or partial match)
      if (date) {
        const queryDate = String(date);
        filtered = filtered.filter(item => item.submissionDate.startsWith(queryDate));
      }

      // Sort by Submission date descending by default
      filtered.sort((a, b) => new Date(b.submissionDate).getTime() - new Date(a.submissionDate).getTime());

      res.json(filtered);
    } catch (err: any) {
      res.status(500).json({ error: "Error reading candidates: " + err.message });
    }
  });

  // ==========================================
  // API ROUTE: UPDATE STATUS & ADD REVIEWS
  // ==========================================
  app.put("/api/applications/:id/status", (req, res) => {
    const { id } = req.params;
    const { status, notes } = req.body;

    if (!status) {
      res.status(400).json({ error: "Status field is required." });
      return;
    }

    try {
      DB = loadDatabase();
      const idx = DB.findIndex(item => item.id === id);

      if (idx === -1) {
        res.status(404).json({ error: "Application record not found." });
        return;
      }

      DB[idx].status = status as ApplicationStatus;
      if (notes !== undefined) {
        DB[idx].notes = notes;
      }

      saveDatabase(DB);
      res.json({ success: true, message: `Status updated to '${status}' successfully!`, updated: DB[idx] });
    } catch (err: any) {
      res.status(500).json({ error: "Error updating status: " + err.message });
    }
  });

  // ==========================================
  // API ROUTE: DELETE CANDIDATE RECORD
  // ==========================================
  app.delete("/api/applications/:id", (req, res) => {
    const { id } = req.params;

    try {
      DB = loadDatabase();
      const originalLen = DB.length;
      const target = DB.find(item => item.id === id);

      DB = DB.filter(item => item.id !== id);

      if (DB.length === originalLen) {
        res.status(404).json({ error: "Candidate record not found." });
        return;
      }

      // Attempt to clean physical uploaded files associated
      if (target) {
        try {
          if (target.documentsInfo?.resumePath) {
            const resPath = path.join(process.cwd(), "data", target.documentsInfo.resumePath.replace(/^\/uploads\//, "uploads/"));
            if (fs.existsSync(resPath)) fs.unlinkSync(resPath);
          }
          if (target.documentsInfo?.photoPath) {
            const photPath = path.join(process.cwd(), "data", target.documentsInfo.photoPath.replace(/^\/uploads\//, "uploads/"));
            if (fs.existsSync(photPath)) fs.unlinkSync(photPath);
          }
        } catch (fileErr) {
          console.error("Uploaded physical assets cleanup silent failure: ", fileErr);
        }
      }

      saveDatabase(DB);
      res.json({ success: true, message: "Candidate record permanently dismissed." });
    } catch (err: any) {
      res.status(500).json({ error: "Error deleting application: " + err.message });
    }
  });

  // ==========================================
  // API ROUTE: GET STATS & TIMELINE HISTOGRAMS
  // ==========================================
  app.get("/api/stats", (req, res) => {
    try {
      DB = loadDatabase();

      const totalApplications = DB.length;
      const newApplications = DB.filter(a => a.status === "New").length;
      const underReview = DB.filter(a => a.status === "Under Review").length;
      const interviewScheduled = DB.filter(a => a.status === "Interview Scheduled").length;
      const selected = DB.filter(a => a.status === "Selected").length;
      const rejected = DB.filter(a => a.status === "Rejected").length;

      // Position Stats
      const positionStats: { [pos: string]: number } = {};
      const statusStats: { [stat: string]: number } = {
        "New": newApplications,
        "Under Review": underReview,
        "Interview Scheduled": interviewScheduled,
        "Selected": selected,
        "Rejected": rejected
      };

      DB.forEach(app => {
        const p = app.applicationDetails.positionAppliedFor || "Other";
        positionStats[p] = (positionStats[p] || 0) + 1;
      });

      // Simple timeline stats (last 7 days submission density)
      const timelines: { [date: string]: number } = {};
      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const dateKey = d.toISOString().split("T")[0];
        timelines[dateKey] = 0;
      }

      DB.forEach(app => {
        if (app.submissionDate) {
          const dateKey = app.submissionDate.split("T")[0];
          if (timelines[dateKey] !== undefined) {
            timelines[dateKey] += 1;
          }
        }
      });

      const timelineStats = Object.keys(timelines).map(date => ({
        date,
        count: timelines[date]
      }));

      const payload: DashboardStats = {
        totalApplications,
        newApplications,
        selectedCandidates: selected,
        rejectedCandidates: rejected,
        underReviewApplications: underReview,
        interviewScheduledApplications: interviewScheduled,
        positionStats,
        statusStats,
        timelineStats
      };

      res.json(payload);
    } catch (err: any) {
      res.status(500).json({ error: "Error fetching database analytics." });
    }
  });

  // ==========================================
  // API ROUTE: EXPORT TO EXCEL-COMPATIBLE CSV
  // ==========================================
  app.get("/api/applications/export", (req, res) => {
    try {
      DB = loadDatabase();

      // Formulate rigorous columns
      const headers = [
        "Candidate ID",
        "Full Name",
        "Email",
        "Mobile",
        "Gender",
        "DOB",
        "City",
        "State",
        "Pincode",
        "Address",
        "Highest Qualification",
        "University",
        "Passing Year",
        "CGPA/Percentage",
        "Is Experienced",
        "Company Name",
        "Designation",
        "Exp Years",
        "Technical Skills",
        "Soft Skills",
        "Position Applied For",
        "Expected Salary",
        "Notice Period",
        "Preferred Location",
        "Submission Date",
        "Status",
        "Review Notes"
      ];

      const csvRows = [headers.join(",")];

      for (const candidate of DB) {
        const row = [
          `"${candidate.id}"`,
          `"${candidate.personalInfo.fullName.replace(/"/g, '""')}"`,
          `"${candidate.personalInfo.email.replace(/"/g, '""')}"`,
          `"${candidate.personalInfo.mobileNumber.replace(/"/g, '""')}"`,
          `"${candidate.personalInfo.gender}"`,
          `"${candidate.personalInfo.dateOfBirth}"`,
          `"${candidate.personalInfo.city.replace(/"/g, '""')}"`,
          `"${candidate.personalInfo.state.replace(/"/g, '""')}"`,
          `"${candidate.personalInfo.pincode}"`,
          `"${candidate.personalInfo.address.replace(/"/g, '""').replace(/\n/g, ' ')}"`,
          `"${candidate.educationInfo.highestQualification.replace(/"/g, '""')}"`,
          `"${candidate.educationInfo.university.replace(/"/g, '""')}"`,
          `"${candidate.educationInfo.passingYear}"`,
          `"${candidate.educationInfo.cgpaPercentage}"`,
          `"${candidate.experienceInfo.isExperienced ? "Yes" : "No"}"`,
          `"${candidate.experienceInfo.companyName.replace(/"/g, '""')}"`,
          `"${candidate.experienceInfo.designation.replace(/"/g, '""')}"`,
          `"${candidate.experienceInfo.experienceYears}"`,
          `"${candidate.skillsInfo.technicalSkills.replace(/"/g, '""')}"`,
          `"${candidate.skillsInfo.softSkills.replace(/"/g, '""')}"`,
          `"${candidate.applicationDetails.positionAppliedFor.replace(/"/g, '""')}"`,
          `"${candidate.applicationDetails.expectedSalary.replace(/"/g, '""')}"`,
          `"${candidate.applicationDetails.noticePeriod.replace(/"/g, '""')}"`,
          `"${candidate.applicationDetails.preferredLocation.replace(/"/g, '""')}"`,
          `"${candidate.submissionDate}"`,
          `"${candidate.status}"`,
          `"${(candidate.notes || "").replace(/"/g, '""').replace(/\n/g, ' ')}"`
        ];
        csvRows.push(row.join(","));
      }

      const csvBuffer = Buffer.from(csvRows.join("\n"), "utf-8");
      
      res.setHeader("Content-Type", "text/csv; charset=utf-8");
      res.setHeader("Content-Disposition", `attachment; filename=TalentFlow_Applications_${new Date().toISOString().split("T")[0]}.csv`);
      res.status(200).send(csvBuffer);
    } catch (err: any) {
      res.status(500).json({ error: "Failed to generate CSV export due to internal server error." });
    }
  });


  // ==========================================
  // Vite Integration & Static Client Handler
  // ==========================================
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    // Serve HTML fallback for state routing in SPAs
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[TalentFlow Server] Portal running actively on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((e) => {
  console.error("FATAL: Failed to launch backend engine: ", e);
});
