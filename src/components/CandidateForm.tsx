import React, { useState, useEffect } from "react";
import { 
  User, Mail, Phone, Calendar, MapPin, GraduationCap, Building, 
  Briefcase, Wrench, UploadCloud, X, RefreshCw, FileText, Camera,
  ArrowRight, ArrowLeft, Check, AlertCircle, FileSpreadsheet, HeartHandshake
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { PersonalInfo, EducationInfo, ExperienceInfo, SkillsInfo, ApplicationDetails } from "../types";

// Constant Positions options for HR consistency
const POSITIONS = [
  "Software Engineer (Frontend)",
  "Software Engineer (Backend)",
  "Software Engineer (Full Stack)",
  "UI/UX Designer",
  "Product Manager",
  "Data Scientist",
  "QA Automation Engineer",
  "HR Specialist"
];

const LOCATIONS = [
  "Bengaluru (HQ)",
  "Hyderabad",
  "Pune",
  "Mumbai",
  "Delhi NCR",
  "Remote"
];

interface CandidateFormProps {
  onBackToHome?: () => void;
}

export default function CandidateForm({ onBackToHome }: CandidateFormProps) {
  // 5 Step Stages: 1. Personal, 2. Academic, 3. Experience, 4. Skills & Priorities, 5. Files & Captcha
  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = 5;

  // Form Fields State
  const [personalInfo, setPersonalInfo] = useState<PersonalInfo>({
    fullName: "",
    email: "",
    mobileNumber: "",
    dateOfBirth: "",
    gender: "Male",
    address: "",
    city: "",
    state: "",
    pincode: ""
  });

  const [educationInfo, setEducationInfo] = useState<EducationInfo>({
    highestQualification: "",
    university: "",
    passingYear: "",
    cgpaPercentage: ""
  });

  const [experienceInfo, setExperienceInfo] = useState<ExperienceInfo>({
    isExperienced: false,
    companyName: "",
    designation: "",
    experienceYears: "0"
  });

  const [skillsInfo, setSkillsInfo] = useState<SkillsInfo>({
    technicalSkills: "",
    softSkills: ""
  });

  const [appDetails, setAppDetails] = useState<ApplicationDetails>({
    positionAppliedFor: POSITIONS[0],
    expectedSalary: "",
    noticePeriod: "Immediate",
    preferredLocation: LOCATIONS[0]
  });

  // Uploaded Files State (Not stored in localStorage draft)
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string>("");

  // CAPTCHA State
  const [captchaId, setCaptchaId] = useState("");
  const [captchaQuestion, setCaptchaQuestion] = useState("Loading verification challenge...");
  const [captchaAnswer, setCaptchaAnswer] = useState("");
  const [captchaLoading, setCaptchaLoading] = useState(false);

  // UI Flow alerts and submissions loaders
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionSuccess, setSubmissionSuccess] = useState<any | null>(null);
  const [apiErrorMessage, setApiErrorMessage] = useState("");

  // Load CAPTCHA challenge
  const fetchCaptcha = async () => {
    setCaptchaLoading(true);
    try {
      const res = await fetch("/api/captcha");
      const data = await res.json();
      if (res.ok) {
        setCaptchaId(data.captchaId);
        setCaptchaQuestion(data.captchaQuestion);
        setCaptchaAnswer("");
      }
    } catch (e) {
      console.error("CAPTCHA fetch failure", e);
      setCaptchaQuestion("Failsafe: Resolve Math equation 7 + 4 = ?");
    } finally {
      setCaptchaLoading(false);
    }
  };

  // 1. Auto-Load Form Draft on first mount
  useEffect(() => {
    const draft = localStorage.getItem("talentflow_draft_form");
    if (draft) {
      try {
        const parsed = JSON.parse(draft);
        if (parsed.personalInfo) setPersonalInfo(parsed.personalInfo);
        if (parsed.educationInfo) setEducationInfo(parsed.educationInfo);
        if (parsed.experienceInfo) setExperienceInfo(parsed.experienceInfo);
        if (parsed.skillsInfo) setSkillsInfo(parsed.skillsInfo);
        if (parsed.appDetails) setAppDetails(parsed.appDetails);
      } catch (err) {
        console.error("Draft parsing failure", err);
      }
    }
    fetchCaptcha();
  }, []);

  // 2. Auto-Save Draft when fields are updated
  useEffect(() => {
    const dataToSave = {
      personalInfo,
      educationInfo,
      experienceInfo,
      skillsInfo,
      appDetails
    };
    localStorage.setItem("talentflow_draft_form", JSON.stringify(dataToSave));
  }, [personalInfo, educationInfo, experienceInfo, skillsInfo, appDetails]);

  // Handle Clean State Wipe out
  const handleResetDraft = () => {
    if (window.confirm("Are you sure you want to clear your current application draft? This will wipe out all inputs.")) {
      setPersonalInfo({
        fullName: "",
        email: "",
        mobileNumber: "",
        dateOfBirth: "",
        gender: "Male",
        address: "",
        city: "",
        state: "",
        pincode: ""
      });
      setEducationInfo({
        highestQualification: "",
        university: "",
        passingYear: "",
        cgpaPercentage: ""
      });
      setExperienceInfo({
        isExperienced: false,
        companyName: "",
        designation: "",
        experienceYears: "0"
      });
      setSkillsInfo({
        technicalSkills: "",
        softSkills: ""
      });
      setAppDetails({
        positionAppliedFor: POSITIONS[0],
        expectedSalary: "",
        noticePeriod: "Immediate",
        preferredLocation: LOCATIONS[0]
      });
      setResumeFile(null);
      setPhotoFile(null);
      setPhotoPreviewUrl("");
      setValidationErrors([]);
      localStorage.removeItem("talentflow_draft_form");
      setCurrentStep(1);
    }
  };

  // Image change handler with dynamic Blob URL creation
  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert("Photo image size exceeds 5MB. Please upload a smaller avatar.");
        return;
      }
      setPhotoFile(file);
      setPhotoPreviewUrl(URL.createObjectURL(file));
    }
  };

  // Resume change handler with validation
  const handleResumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const ext = file.name.substring(file.name.lastIndexOf(".")).toLowerCase();
      if (![".pdf", ".doc", ".docx"].includes(ext)) {
        alert("Invalid file format. Resume must be in PDF, DOC, or DOCX extensions.");
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        alert("Resume file exceeds 5MB size limit.");
        return;
      }
      setResumeFile(file);
    }
  };

  // Client-Side Step validation logic
  const validateStep = (stepNo: number): boolean => {
    const errors: string[] = [];

    if (stepNo === 1) {
      if (!personalInfo.fullName.trim()) errors.push("Please provide your full legal name.");
      if (!personalInfo.email.trim() || !/\S+@\S+\.\S+/.test(personalInfo.email)) errors.push("Provide a valid email address.");
      if (!personalInfo.mobileNumber.trim() || personalInfo.mobileNumber.replace(/\D/g, "").length < 8) {
        errors.push("Provide a valid mobile number with at least 8 digits.");
      }
      if (!personalInfo.dateOfBirth) errors.push("Date of birth is required.");
      if (!personalInfo.city.trim()) errors.push("Please provide your residency city.");
      if (!personalInfo.pincode.trim() || personalInfo.pincode.length < 4) errors.push("Pincode must be at least 4 digits.");
    }

    if (stepNo === 2) {
      if (!educationInfo.highestQualification.trim()) errors.push("Select or type your highest qualification degree.");
      if (!educationInfo.university.trim()) errors.push("University/College field cannot be empty.");
      if (!educationInfo.passingYear.trim()) errors.push("Provide the year you completed your academic program.");
      if (!educationInfo.cgpaPercentage.trim()) errors.push("Provide your overall score (e.g. 9.1 CGPA or 82%).");
    }

    if (stepNo === 3) {
      if (experienceInfo.isExperienced) {
        if (!experienceInfo.companyName.trim()) errors.push("Please specify your current or previous company name.");
        if (!experienceInfo.designation.trim()) errors.push("Please specify your current or previous job designation.");
        if (parseFloat(experienceInfo.experienceYears) <= 0 || !experienceInfo.experienceYears) {
          errors.push("Experience duration must be a realistic number greater than zero.");
        }
      }
    }

    if (stepNo === 4) {
      if (!skillsInfo.technicalSkills.trim()) errors.push("Provide at least 2 technical skills (e.g., React, TypeScript).");
      if (!skillsInfo.softSkills.trim()) errors.push("Specify soft skills (e.g., Team Player, Solution design).");
      if (!appDetails.expectedSalary.trim()) errors.push("Please specify your expected compensation package.");
    }

    if (stepNo === 5) {
      if (!resumeFile) errors.push("Resume document is strictly required to submit your job application.");
      if (!captchaAnswer.trim()) errors.push("Solve the security challenge in the CAPTCHA block.");
    }

    setValidationErrors(errors);
    return errors.length === 0;
  };

  const handleNextStep = () => {
    if (validateStep(currentStep)) {
      setValidationErrors([]);
      setCurrentStep((prev) => Math.min(prev + 1, totalSteps));
    }
  };

  const handlePrevStep = () => {
    setValidationErrors([]);
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  // Perform multi-part submit to backend Express router
  const handleFormSubmission = async (e: React.FormEvent) => {
    e.preventDefault();
    setApiErrorMessage("");
    setValidationErrors([]);

    if (!validateStep(5)) {
      return;
    }

    setIsSubmitting(true);

    try {
      // Package application with FormData for uploading physical files and json
      const data = new FormData();
      data.append("captchaId", captchaId);
      data.append("captchaAnswer", captchaAnswer);
      
      data.append("personalInfo", JSON.stringify(personalInfo));
      data.append("educationInfo", JSON.stringify(educationInfo));
      data.append("experienceInfo", JSON.stringify(experienceInfo));
      data.append("skillsInfo", JSON.stringify(skillsInfo));
      data.append("applicationDetails", JSON.stringify(appDetails));

      if (resumeFile) data.append("resume", resumeFile);
      if (photoFile) data.append("photo", photoFile);

      const response = await fetch("/api/applications", {
        method: "POST",
        body: data,
      });

      const jsonResult = await response.json();

      if (response.ok) {
        // Application entered successfully! Wipe out local storage draft
        localStorage.removeItem("talentflow_draft_form");
        setSubmissionSuccess(jsonResult);
      } else {
        setApiErrorMessage(jsonResult.error || "An unexpected error occurred during submission.");
        // Fetch fresh CAPTCHA code so they can solve a new one instantly on error
        fetchCaptcha();
      }
    } catch (err: any) {
      console.error(err);
      setApiErrorMessage("Network Connection failure. Could not connect to the backend server.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Progress Bar Percentage math
  const progressPercent = Math.min((currentStep / totalSteps) * 100, 100);

  // Success summary display
  if (submissionSuccess) {
    return (
      <div id="form-success-card" className="w-full max-w-2xl mx-auto px-4 py-8">
        <motion.div 
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="glass-card rounded-3xl p-8 text-center shadow-xl relative overflow-hidden backdrop-blur-md"
        >
          {/* Accent light banner */}
          <div className="absolute top-0 inset-x-0 h-2 bg-gradient-to-r from-emerald-400 to-teal-500" />
          
          <div className="mx-auto h-20 w-20 bg-emerald-50 dark:bg-emerald-950/40 rounded-full flex items-center justify-center mb-6 shadow-sm border border-emerald-200/50 dark:border-emerald-800/30">
            <Check className="h-10 w-10 text-emerald-500" />
          </div>

          <h2 className="text-3xl font-display font-extrabold text-slate-800 dark:text-white tracking-tight leading-none mb-3">
            Application Registered!
          </h2>
          <p className="text-slate-500 dark:text-slate-400 max-w-md mx-auto text-sm md:text-base leading-relaxed mb-6">
            Congratulations. Your candidate profile has been safely processed by our talent acquisitions engine.
          </p>

          <div className="bg-slate-50/70 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-850 rounded-2xl p-5 mb-8 text-left max-w-md mx-auto">
            <div className="mb-3.5 flex justify-between items-center text-xs">
              <span className="text-slate-500 uppercase tracking-widest font-mono font-medium">Application Ref</span>
              <span className="text-blue-500 font-mono font-bold select-all bg-blue-500/10 px-2 py-0.5 rounded">
                #{submissionSuccess.applicationId ? submissionSuccess.applicationId.substring(0, 8) : "TF-AUTO"}
              </span>
            </div>
            
            <div className="space-y-2 text-sm border-t border-dashed border-slate-200/60 dark:border-slate-800/60 pt-3">
              <div className="flex justify-between">
                <span className="text-slate-400">Position:</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">{appDetails.positionAppliedFor}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Candidate Email:</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">{personalInfo.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Notice Interval:</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">{appDetails.noticePeriod}</span>
              </div>
            </div>
          </div>

          <div className="space-y-3 max-w-sm mx-auto">
            <button
              id="success-new-app-btn"
              onClick={() => {
                setSubmissionSuccess(null);
                setCurrentStep(1);
                setPersonalInfo({
                  fullName: "",
                  email: "",
                  mobileNumber: "",
                  dateOfBirth: "",
                  gender: "Male",
                  address: "",
                  city: "",
                  state: "",
                  pincode: ""
                });
                setResumeFile(null);
                setPhotoFile(null);
                setPhotoPreviewUrl("");
              }}
              className="w-full py-3.5 px-6 rounded-xl font-semibold bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/10 cursor-pointer hover:shadow-lg hover:shadow-blue-500/20 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
            >
              Apply for another Role
            </button>

            {onBackToHome && (
              <button
                id="success-home-btn"
                onClick={onBackToHome}
                className="w-full py-2.5 px-6 rounded-xl font-medium text-slate-600 dark:text-slate-300 border border-slate-200/60 dark:border-slate-800/80 bg-white/50 dark:bg-slate-900/40 hover:bg-slate-50 dark:hover:bg-slate-900/80 cursor-pointer transition-colors"
              >
                Back to Welcome Hub
              </button>
            )}
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-3xl mx-auto px-4 py-6" id="job-portal-wizard">
      
      {/* Header and Back Link */}
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-6">
        <div>
          {onBackToHome && (
            <button 
              onClick={onBackToHome}
              className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline mb-2 flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="h-3 w-3" /> Back to Welcome Hub
            </button>
          )}
          <h1 className="text-2xl md:text-3xl font-display font-extrabold text-slate-800 dark:text-white tracking-tight leading-none">
            Job Candidate Application
          </h1>
          <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Let's match your skillset with our multi-million dollar venture. Draft saves automatically.
          </p>
        </div>

        <button
          id="wipe-form-draft-btn"
          onClick={handleResetDraft}
          className="text-xs py-2 px-3 border border-red-200/50 dark:border-red-950/40 hover:bg-red-50 dark:hover:bg-red-950/20 text-red-600 rounded-xl font-medium flex items-center gap-1.5 cursor-pointer transition-colors self-start md:self-auto"
        >
          <X className="h-3.5 w-3.5" /> Reset Draft
        </button>
      </div>

      {/* Progress Track and Indicators */}
      <div className="glass-card rounded-2xl p-4 md:p-5 mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-bold text-blue-600 dark:text-blue-400 font-mono">
            STEP {currentStep} OF {totalSteps}
          </span>
          <span className="text-xs text-slate-400 dark:text-slate-500">
            {Math.round(progressPercent)}% Accomplished
          </span>
        </div>
        
        {/* Animated Progress Bar */}
        <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
          <motion.div 
            className="h-full bg-gradient-to-r from-blue-500 to-indigo-500"
            initial={{ width: 0 }}
            animate={{ width: `${progressPercent}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>

        {/* Textual Step Headers Display */}
        <div className="flex items-center gap-2.5 mt-3 pt-3 border-t border-slate-100 dark:border-slate-800/60">
          {currentStep === 1 && (
            <div className="flex items-center gap-2">
              <User className="h-4.5 w-4.5 text-blue-500" />
              <div>
                <h3 className="text-xs md:text-sm font-semibold text-slate-800 dark:text-slate-200 font-display">Personal Profile Data</h3>
                <p className="text-[10px] text-slate-400">Provide legal identification and address contact fields</p>
              </div>
            </div>
          )}
          {currentStep === 2 && (
            <div className="flex items-center gap-2">
              <GraduationCap className="h-4.5 w-4.5 text-blue-500" />
              <div>
                <h3 className="text-xs md:text-sm font-semibold text-slate-800 dark:text-slate-200 font-display">Academic Qualifications</h3>
                <p className="text-[10px] text-slate-400">List highest college qualification credentials</p>
              </div>
            </div>
          )}
          {currentStep === 3 && (
            <div className="flex items-center gap-2">
              <Briefcase className="h-4.5 w-4.5 text-blue-500" />
              <div>
                <h3 className="text-xs md:text-sm font-semibold text-slate-800 dark:text-slate-200 font-display">Professional History</h3>
                <p className="text-[10px] text-slate-400">Specify work status and employer history logs</p>
              </div>
            </div>
          )}
          {currentStep === 4 && (
            <div className="flex items-center gap-2">
              <Wrench className="h-4.5 w-4.5 text-blue-500" />
              <div>
                <h3 className="text-xs md:text-sm font-semibold text-slate-800 dark:text-slate-200 font-display">Skills & Job Specifications</h3>
                <p className="text-[10px] text-slate-400">Input software toolkits, soft skills, notice period</p>
              </div>
            </div>
          )}
          {currentStep === 5 && (
            <div className="flex items-center gap-2">
              <UploadCloud className="h-4.5 w-4.5 text-blue-500" />
              <div>
                <h3 className="text-xs md:text-sm font-semibold text-slate-800 dark:text-slate-200 font-display">Verification & Files Upload</h3>
                <p className="text-[10px] text-slate-400">Upload profile image, PDF resume, and confirm captcha</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Validation alert banner if step failed */}
      {validationErrors.length > 0 && (
        <motion.div 
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-3 border border-red-200/50 dark:border-red-950/20 bg-red-500/10 rounded-xl mb-4 text-xs font-medium text-red-600 flex items-start gap-2"
        >
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold uppercase tracking-wider block mb-1">Please fix the following:</span>
            <ul className="list-disc pl-4 space-y-0.5 text-[11px]">
              {validationErrors.map((err, i) => <li key={i}>{err}</li>)}
            </ul>
          </div>
        </motion.div>
      )}

      {/* API Submission Error Bar */}
      {apiErrorMessage && (
        <div className="p-4 bg-rose-500/10 border border-rose-500/25 rounded-2xl mb-4 text-xs font-semibold text-rose-500 flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{apiErrorMessage}</span>
        </div>
      )}

      {/* Interactive Form Steps Wrapper */}
      <form onSubmit={handleFormSubmission} noValidate>
        <div id="step-content">
          <AnimatePresence mode="wait">
            {/* STEP 1: PERSONAL INFORMATION */}
            {currentStep === 1 && (
              <motion.div
                key="step1"
                initial={{ x: 15, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -15, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="glass-card rounded-3xl p-5 md:p-6 mb-6 space-y-4"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Full Name */}
                  <div className="relative">
                    <label htmlFor="fullName" className="block text-xs font-600 text-slate-500 dark:text-slate-400 mb-1.5 font-display">Full Legal Name *</label>
                    <div className="relative">
                      <User className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                      <input
                        type="text"
                        id="fullName"
                        value={personalInfo.fullName}
                        onChange={(e) => setPersonalInfo({ ...personalInfo, fullName: e.target.value })}
                        placeholder="John Doe"
                        className="glass-input text-sm w-full outline-hidden py-2.5 pl-9 pr-4 rounded-xl text-slate-800 dark:text-white"
                        required
                      />
                    </div>
                  </div>

                  {/* Email */}
                  <div className="relative">
                    <label htmlFor="email" className="block text-xs font-600 text-slate-500 dark:text-slate-400 mb-1.5 font-display">Email Address *</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                      <input
                        type="email"
                        id="email"
                        value={personalInfo.email}
                        onChange={(e) => setPersonalInfo({ ...personalInfo, email: e.target.value })}
                        placeholder="hello@startup.com"
                        className="glass-input text-sm w-full outline-hidden py-2.5 pl-9 pr-4 rounded-xl text-slate-800 dark:text-white"
                        required
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Mobile Number */}
                  <div className="relative">
                    <label htmlFor="mobileNumber" className="block text-xs font-600 text-slate-500 dark:text-slate-400 mb-1.5 font-display">Mobile Number *</label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                      <input
                        type="tel"
                        id="mobileNumber"
                        value={personalInfo.mobileNumber}
                        onChange={(e) => setPersonalInfo({ ...personalInfo, mobileNumber: e.target.value })}
                        placeholder="+91 99000 88000"
                        className="glass-input text-sm w-full outline-hidden py-2.5 pl-9 pr-4 rounded-xl text-slate-800 dark:text-white"
                        required
                      />
                    </div>
                  </div>

                  {/* Date of Birth */}
                  <div className="relative">
                    <label htmlFor="dateOfBirth" className="block text-xs font-600 text-slate-500 dark:text-slate-400 mb-1.5 font-display">Date of Birth *</label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                      <input
                        type="date"
                        id="dateOfBirth"
                        value={personalInfo.dateOfBirth}
                        onChange={(e) => setPersonalInfo({ ...personalInfo, dateOfBirth: e.target.value })}
                        className="glass-input text-sm w-full outline-hidden py-2.5 pl-9 pr-4 rounded-xl text-slate-800 dark:text-white cursor-pointer"
                        required
                      />
                    </div>
                  </div>

                  {/* Gender Select */}
                  <div className="relative">
                    <label htmlFor="gender" className="block text-xs font-600 text-slate-500 dark:text-slate-400 mb-1.5 font-display">Gender Choice</label>
                    <select
                      id="gender"
                      value={personalInfo.gender}
                      onChange={(e) => setPersonalInfo({ ...personalInfo, gender: e.target.value })}
                      className="glass-input text-sm w-full outline-hidden py-2.5 px-4 rounded-xl text-slate-800 dark:text-white cursor-pointer"
                    >
                      <option value="Male" className="dark:bg-slate-900">Male</option>
                      <option value="Female" className="dark:bg-slate-900">Female</option>
                      <option value="Non-Binary" className="dark:bg-slate-900">Non-Binary</option>
                      <option value="Prefer Not to Say" className="dark:bg-slate-900">Prefer Not to Say</option>
                    </select>
                  </div>
                </div>

                {/* Full Address */}
                <div className="relative">
                  <label htmlFor="address" className="block text-xs font-600 text-slate-500 dark:text-slate-400 mb-1.5 font-display">Complete Mailing Address</label>
                  <textarea
                    id="address"
                    value={personalInfo.address}
                    onChange={(e) => setPersonalInfo({ ...personalInfo, address: e.target.value })}
                    placeholder="Provide Flat number, suite, apartment floor, sector, street name"
                    rows={2}
                    className="glass-input text-sm w-full outline-hidden py-2.5 px-4 rounded-xl text-slate-800 dark:text-white resize-none"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* City */}
                  <div className="relative">
                    <label htmlFor="city" className="block text-xs font-600 text-slate-500 dark:text-slate-400 mb-1.5 font-display">City *</label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                      <input
                        type="text"
                        id="city"
                        value={personalInfo.city}
                        onChange={(e) => setPersonalInfo({ ...personalInfo, city: e.target.value })}
                        placeholder="Bengaluru"
                        className="glass-input text-sm w-full outline-hidden py-2.5 pl-9 pr-4 rounded-xl text-slate-800 dark:text-white"
                        required
                      />
                    </div>
                  </div>

                  {/* State */}
                  <div className="relative">
                    <label htmlFor="state" className="block text-xs font-600 text-slate-500 dark:text-slate-400 mb-1.5 font-display">State / Province</label>
                    <input
                      type="text"
                      id="state"
                      value={personalInfo.state}
                      onChange={(e) => setPersonalInfo({ ...personalInfo, state: e.target.value })}
                      placeholder="Karnataka"
                      className="glass-input text-sm w-full outline-hidden py-2.5 px-4 rounded-xl text-slate-800 dark:text-white"
                    />
                  </div>

                  {/* Pincode */}
                  <div className="relative">
                    <label htmlFor="pincode" className="block text-xs font-600 text-slate-500 dark:text-slate-400 mb-1.5 font-display">Pincode / Zip Code *</label>
                    <input
                      type="text"
                      id="pincode"
                      value={personalInfo.pincode}
                      onChange={(e) => setPersonalInfo({ ...personalInfo, pincode: e.target.value })}
                      placeholder="560102"
                      className="glass-input text-sm w-full outline-hidden py-2.5 px-4 rounded-xl text-slate-800 dark:text-white"
                      required
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {/* STEP 2: EDUCATION */}
            {currentStep === 2 && (
              <motion.div
                key="step2"
                initial={{ x: 15, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -15, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="glass-card rounded-3xl p-5 md:p-6 mb-6 space-y-4"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Highest Qualification */}
                  <div className="relative">
                    <label htmlFor="highestQualification" className="block text-xs font-600 text-slate-500 dark:text-slate-400 mb-1.5 font-display">Highest Academic Qualification *</label>
                    <select
                      id="highestQualification"
                      value={educationInfo.highestQualification}
                      onChange={(e) => setEducationInfo({ ...educationInfo, highestQualification: e.target.value })}
                      className="glass-input text-sm w-full outline-hidden py-2.5 px-4 rounded-xl text-slate-800 dark:text-white cursor-pointer"
                    >
                      <option value="" className="dark:bg-slate-900">Select qualification level</option>
                      <option value="B.Tech / B.E." className="dark:bg-slate-900">B.Tech / B.E. (Tech Bachelor)</option>
                      <option value="M.Tech / M.E." className="dark:bg-slate-900">M.Tech / M.E. (Tech Master)</option>
                      <option value="BCA / B.Sc Computer Science" className="dark:bg-slate-900">BCA / B.Sc Computer Science</option>
                      <option value="MCA / M.Sc Info Tech" className="dark:bg-slate-900">MCA / M.Sc Info Tech</option>
                      <option value="MBA / Business Master" className="dark:bg-slate-900">MBA / Business Master</option>
                      <option value="PhD / Doctorate" className="dark:bg-slate-900">PhD / Doctorate</option>
                      <option value="Other UG / PG Level" className="dark:bg-slate-900">Other Graduate Program</option>
                    </select>
                  </div>

                  {/* University */}
                  <div className="relative">
                    <label htmlFor="university" className="block text-xs font-600 text-slate-500 dark:text-slate-400 mb-1.5 font-display">University / College Name *</label>
                    <div className="relative">
                      <GraduationCap className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                      <input
                        type="text"
                        id="university"
                        value={educationInfo.university}
                        onChange={(e) => setEducationInfo({ ...educationInfo, university: e.target.value })}
                        placeholder="BITS Pilani or Delhi University"
                        className="glass-input text-sm w-full outline-hidden py-2.5 pl-9 pr-4 rounded-xl text-slate-800 dark:text-white"
                        required
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Passing Year */}
                  <div className="relative">
                    <label htmlFor="passingYear" className="block text-xs font-600 text-slate-500 dark:text-slate-400 mb-1.5 font-display">Year of Graduation (Passing) *</label>
                    <input
                      type="number"
                      id="passingYear"
                      value={educationInfo.passingYear}
                      onChange={(e) => setEducationInfo({ ...educationInfo, passingYear: e.target.value })}
                      placeholder="2023"
                      min={1990}
                      max={2030}
                      className="glass-input text-sm w-full outline-hidden py-2.5 px-4 rounded-xl text-slate-800 dark:text-white"
                      required
                    />
                  </div>

                  {/* Percentage/CGPA */}
                  <div className="relative">
                    <label htmlFor="cgpaPercentage" className="block text-xs font-600 text-slate-500 dark:text-slate-400 mb-1.5 font-display">Acquired Grade (CGPA / % Score) *</label>
                    <input
                      type="text"
                      id="cgpaPercentage"
                      value={educationInfo.cgpaPercentage}
                      onChange={(e) => setEducationInfo({ ...educationInfo, cgpaPercentage: e.target.value })}
                      placeholder="9.2 CGPA or 88%"
                      className="glass-input text-sm w-full outline-hidden py-2.5 px-4 rounded-xl text-slate-800 dark:text-white"
                      required
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {/* STEP 3: EXPERIENCE */}
            {currentStep === 3 && (
              <motion.div
                key="step3"
                initial={{ x: 15, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -15, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="glass-card rounded-3xl p-5 md:p-6 mb-6 space-y-5"
              >
                {/* Switch Button for Fresher / Experienced */}
                <div className="relative">
                  <label className="block text-xs font-600 text-slate-500 dark:text-slate-400 mb-2 font-display">Current Professional Status</label>
                  <div className="flex gap-4">
                    <button
                      type="button"
                      id="status-fresher"
                      onClick={() => setExperienceInfo({ ...experienceInfo, isExperienced: false, companyName: "", designation: "", experienceYears: "0" })}
                      className={`flex-1 py-3 px-4 rounded-xl font-medium cursor-pointer text-xs md:text-sm flex items-center justify-center gap-2 border transition-all ${
                        !experienceInfo.isExperienced
                          ? "bg-blue-500/10 border-blue-500/40 text-blue-600 dark:text-blue-400 font-semibold"
                          : "bg-white/40 dark:bg-slate-900/40 border-slate-200/50 dark:border-slate-800/40 text-slate-600 dark:text-slate-400"
                      }`}
                    >
                      <HeartHandshake className="h-4 w-4 shrink-0" />
                      Fresher Candidate
                    </button>
                    <button
                      type="button"
                      id="status-experienced"
                      onClick={() => setExperienceInfo({ ...experienceInfo, isExperienced: true })}
                      className={`flex-1 py-3 px-4 rounded-xl font-medium cursor-pointer text-xs md:text-sm flex items-center justify-center gap-2 border transition-all ${
                        experienceInfo.isExperienced
                          ? "bg-indigo-500/10 border-indigo-500/40 text-indigo-600 dark:text-indigo-400 font-semibold"
                          : "bg-white/40 dark:bg-slate-900/40 border-slate-200/50 dark:border-slate-800/40 text-slate-600 dark:text-slate-400"
                      }`}
                    >
                      <Briefcase className="h-4 w-4 shrink-0" />
                      Experienced Professional
                    </button>
                  </div>
                </div>

                {/* Conditional Fields if Experienced is true */}
                <AnimatePresence>
                  {experienceInfo.isExperienced && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="space-y-4 overflow-hidden"
                    >
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Company Name */}
                        <div className="relative">
                          <label htmlFor="companyName" className="block text-xs font-600 text-slate-500 dark:text-slate-400 mb-1.5 font-display">Current / Latest Company *</label>
                          <div className="relative">
                            <Building className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                            <input
                              type="text"
                              id="companyName"
                              value={experienceInfo.companyName}
                              onChange={(e) => setExperienceInfo({ ...experienceInfo, companyName: e.target.value })}
                              placeholder="Google India, TCS, etc."
                              className="glass-input text-sm w-full outline-hidden py-2.5 pl-9 pr-4 rounded-xl text-slate-800 dark:text-white"
                              required
                            />
                          </div>
                        </div>

                        {/* Designation */}
                        <div className="relative">
                          <label htmlFor="designation" className="block text-xs font-600 text-slate-500 dark:text-slate-400 mb-1.5 font-display">Designation *</label>
                          <input
                            type="text"
                            id="designation"
                            value={experienceInfo.designation}
                            onChange={(e) => setExperienceInfo({ ...experienceInfo, designation: e.target.value })}
                            placeholder="Software Engineer II"
                            className="glass-input text-sm w-full outline-hidden py-2.5 px-4 rounded-xl text-slate-800 dark:text-white"
                            required
                          />
                        </div>
                      </div>

                      {/* Experience Years */}
                      <div className="relative w-full md:w-1/2">
                        <label htmlFor="experienceYears" className="block text-xs font-600 text-slate-500 dark:text-slate-400 mb-1.5 font-display">Total Experience (Years) *</label>
                        <input
                          type="number"
                          id="experienceYears"
                          value={experienceInfo.experienceYears}
                          onChange={(e) => setExperienceInfo({ ...experienceInfo, experienceYears: e.target.value })}
                          placeholder="3"
                          min={0.5}
                          step={0.5}
                          className="glass-input text-sm w-full outline-hidden py-2.5 px-4 rounded-xl text-slate-800 dark:text-white"
                          required
                        />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {!experienceInfo.isExperienced && (
                  <div className="p-4 bg-slate-50/50 dark:bg-slate-900/40 rounded-xl border border-slate-100 dark:border-slate-900/60 text-xs text-slate-500 dark:text-slate-400 flex items-start gap-2.5 leading-relaxed">
                    <User className="h-4.5 w-4.5 text-blue-500 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-semibold text-slate-800 dark:text-slate-200 mb-0.5 font-display">Fresher Submission Activated</h4>
                      We heavily support graduating seniors and beginners. Your application will be evaluated based on university portfolios, personal projects, and core technical skills listed in the next step.
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {/* STEP 4: SKILLS & APPLICATION PREFERENCES */}
            {currentStep === 4 && (
              <motion.div
                key="step4"
                initial={{ x: 15, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -15, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="glass-card rounded-3xl p-5 md:p-6 mb-6 space-y-4"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Technical Skills */}
                  <div className="relative">
                    <label htmlFor="technicalSkills" className="block text-xs font-600 text-slate-500 dark:text-slate-400 mb-1.5 font-display">Technical Skills *</label>
                    <textarea
                      id="technicalSkills"
                      value={skillsInfo.technicalSkills}
                      onChange={(e) => setSkillsInfo({ ...skillsInfo, technicalSkills: e.target.value })}
                      placeholder="React, Node.js, Express, MySQL, TypeScript, Git"
                      rows={2}
                      className="glass-input text-sm w-full outline-hidden py-2.5 px-4 rounded-xl text-slate-800 dark:text-white resize-none"
                      required
                    />
                    <span className="text-[10px] text-slate-400 mt-1 block">Separate skills with commas</span>
                  </div>

                  {/* Soft Skills */}
                  <div className="relative">
                    <label htmlFor="softSkills" className="block text-xs font-600 text-slate-500 dark:text-slate-400 mb-1.5 font-display">Soft Skills *</label>
                    <textarea
                      id="softSkills"
                      value={skillsInfo.softSkills}
                      onChange={(e) => setSkillsInfo({ ...skillsInfo, softSkills: e.target.value })}
                      placeholder="Leadership, Collaboration, Adaptability, active listening"
                      rows={2}
                      className="glass-input text-sm w-full outline-hidden py-2.5 px-4 rounded-xl text-slate-800 dark:text-white resize-none"
                      required
                    />
                    <span className="text-[10px] text-slate-400 mt-1 block">Separate with commas</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Position Applied For */}
                  <div className="relative">
                    <label htmlFor="positionAppliedFor" className="block text-xs font-600 text-slate-500 dark:text-slate-400 mb-1.5 font-display">Position Applied For *</label>
                    <select
                      id="positionAppliedFor"
                      value={appDetails.positionAppliedFor}
                      onChange={(e) => setAppDetails({ ...appDetails, positionAppliedFor: e.target.value })}
                      className="glass-input text-sm w-full outline-hidden py-2.5 px-4 rounded-xl text-slate-800 dark:text-white cursor-pointer"
                    >
                      {POSITIONS.map((p) => (
                        <option value={p} key={p} className="dark:bg-slate-900">
                          {p}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Expected Salary */}
                  <div className="relative">
                    <label htmlFor="expectedSalary" className="block text-xs font-600 text-slate-500 dark:text-slate-400 mb-1.5 font-display">Expected Salary (e.g. LPA / USD / Month) *</label>
                    <input
                      type="text"
                      id="expectedSalary"
                      value={appDetails.expectedSalary}
                      onChange={(e) => setAppDetails({ ...appDetails, expectedSalary: e.target.value })}
                      placeholder="e.g. 15 LPA or $80,000/yr"
                      className="glass-input text-sm w-full outline-hidden py-2.5 px-4 rounded-xl text-slate-800 dark:text-white"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Notice Period */}
                  <div className="relative">
                    <label htmlFor="noticePeriod" className="block text-xs font-600 text-slate-500 dark:text-slate-400 mb-1.5 font-display">Notice Period *</label>
                    <select
                      id="noticePeriod"
                      value={appDetails.noticePeriod}
                      onChange={(e) => setAppDetails({ ...appDetails, noticePeriod: e.target.value })}
                      className="glass-input text-sm w-full outline-hidden py-2.5 px-4 rounded-xl text-slate-800 dark:text-white cursor-pointer"
                    >
                      <option value="Immediate" className="dark:bg-slate-900">Immediate / Serving Notice</option>
                      <option value="15 Days" className="dark:bg-slate-900">15 Days</option>
                      <option value="30 Days" className="dark:bg-slate-900">30 Days</option>
                      <option value="60 Days" className="dark:bg-slate-900">60 Days</option>
                      <option value="90 Days" className="dark:bg-slate-900">90 Days</option>
                    </select>
                  </div>

                  {/* Preferred Location */}
                  <div className="relative">
                    <label htmlFor="preferredLocation" className="block text-xs font-600 text-slate-500 dark:text-slate-400 mb-1.5 font-display">Preferred Office Location *</label>
                    <select
                      id="preferredLocation"
                      value={appDetails.preferredLocation}
                      onChange={(e) => setAppDetails({ ...appDetails, preferredLocation: e.target.value })}
                      className="glass-input text-sm w-full outline-hidden py-2.5 px-4 rounded-xl text-slate-800 dark:text-white cursor-pointer"
                    >
                      {LOCATIONS.map((loc) => (
                        <option value={loc} key={loc} className="dark:bg-slate-900">
                          {loc}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </motion.div>
            )}

            {/* STEP 5: DOCUMENTS AND VERIFICATION */}
            {currentStep === 5 && (
              <motion.div
                key="step5"
                initial={{ x: 15, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -15, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="glass-card rounded-3xl p-5 md:p-6 mb-6 space-y-5"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  
                  {/* File Upload 1: Resume document (PDF, DOC, DOCX) */}
                  <div className="relative p-5 border-2 border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-900/20 rounded-2xl flex flex-col items-center justify-center text-center">
                    <input
                      type="file"
                      id="resume-file-input"
                      onChange={handleResumeChange}
                      accept=".pdf,.doc,.docx"
                      className="hidden"
                    />
                    
                    <FileText className="h-10 w-10 text-slate-400 mb-2.5" />
                    
                    <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Resume Upload *
                    </h4>
                    
                    <p className="text-[10px] text-slate-400 mb-4 max-w-[180px]">
                      Conforms to PDF, DOC, or DOCX formats (Maximum 5MB limit)
                    </p>

                    <button
                      type="button"
                      id="trigger-resume-btn"
                      onClick={() => document.getElementById("resume-file-input")?.click()}
                      className="py-1.5 px-3.5 bg-blue-500/10 border border-blue-500/20 hover:bg-blue-500/20 text-blue-600 dark:text-blue-400 text-xs rounded-lg font-semibold cursor-pointer transition-colors"
                    >
                      {resumeFile ? "Change Resume" : "Select Document"}
                    </button>

                    {resumeFile && (
                      <div className="mt-4 p-2 w-full bg-white/70 dark:bg-slate-950/40 rounded-xl flex items-center justify-between text-left border border-slate-100 dark:border-slate-800">
                        <div className="flex items-center gap-1.5 overflow-hidden">
                          <FileSpreadsheet className="h-4 w-4 text-emerald-500 shrink-0" />
                          <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300 truncate tracking-tight">{resumeFile.name}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setResumeFile(null)}
                          className="p-1 text-slate-400 hover:text-red-500 transition-colors"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* File Upload 2: Profile Photo Upload (PNG, JPG, JPEG) */}
                  <div className="relative p-5 border-2 border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-900/20 rounded-2xl flex flex-col items-center justify-center text-center">
                    <input
                      type="file"
                      id="photo-file-input"
                      onChange={handlePhotoChange}
                      accept="image/*"
                      className="hidden"
                    />

                    {photoPreviewUrl ? (
                      <div className="relative mb-3 h-16 w-16 rounded-full overflow-hidden border border-slate-300 dark:border-slate-700 shadow-xs shrink-0 bg-slate-150">
                        <img 
                          src={photoPreviewUrl} 
                          alt="Photo Candidate Preview" 
                          className="h-full w-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setPhotoFile(null);
                            setPhotoPreviewUrl("");
                          }}
                          className="absolute inset-0 bg-black/50 hover:bg-black/70 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity text-white"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ) : (
                      <Camera className="h-10 w-10 text-slate-400 mb-2.5" />
                    )}
                    
                    <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Candidate Avatar / Photo
                    </h4>

                    <p className="text-[10px] text-slate-400 mb-4 max-w-[180px]">
                      Conforms to PNG, JPG, or JPEG format (Maximum 5MB limit)
                    </p>

                    <button
                      type="button"
                      id="trigger-photo-btn"
                      onClick={() => document.getElementById("photo-file-input")?.click()}
                      className="py-1.5 px-3.5 bg-blue-500/10 border border-blue-500/20 hover:bg-blue-500/20 text-blue-600 dark:text-blue-400 text-xs rounded-lg font-semibold cursor-pointer transition-colors"
                    >
                      {photoFile ? "Change Avatar Image" : "Select Image"}
                    </button>
                  </div>

                </div>

                {/* Server CAPTCHA Verification Area */}
                <div className="p-4 border border-blue-100 dark:border-slate-800 bg-white/70 dark:bg-slate-950/60 rounded-2xl">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-blue-500 animate-pulse" />
                        <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 font-display">
                          Instant Human Challenge
                        </h4>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 max-w-[320px]">
                        Anti-spam verification: solve the math problem below.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={fetchCaptcha}
                      disabled={captchaLoading}
                      className="flex items-center gap-1.5 text-[10px] px-2.5 py-1 text-slate-500 hover:text-blue-500 dark:text-slate-400/80 cursor-pointer border border-slate-100 dark:border-slate-800 rounded-lg"
                    >
                      <RefreshCw className={`h-3 w-3 ${captchaLoading ? "animate-spin" : ""}`} />
                      Regenerate
                    </button>
                  </div>

                  <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-slate-100 dark:border-slate-800/60">
                    <div className="flex items-center gap-2 bg-slate-550 min-h-[38px] px-3.5 bg-slate-50/80 dark:bg-slate-900/80 border border-slate-100 dark:border-slate-850 rounded-xl relative select-none">
                      <span className="text-xs font-bold font-mono text-slate-700 dark:text-slate-300">{captchaQuestion}</span>
                    </div>

                    <div className="relative">
                      <input
                        type="number"
                        id="captchaAnswer"
                        value={captchaAnswer}
                        onChange={(e) => setCaptchaAnswer(e.target.value)}
                        placeholder="Result"
                        className="glass-input text-sm w-full outline-hidden py-2 px-3.5 rounded-xl text-slate-800 dark:text-white"
                        required
                      />
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Action Controls Footer */}
        <div className="flex justify-between items-center gap-4 mt-6 pt-4 border-t border-slate-200/50 dark:border-slate-800/40">
          {currentStep > 1 ? (
            <button
              type="button"
              id="wizard-prev-btn"
              onClick={handlePrevStep}
              className="py-2.5 px-4 rounded-xl border border-slate-200/50 dark:border-slate-800 bg-white/50 dark:bg-slate-900/60 hover:bg-slate-100 text-slate-600 dark:text-slate-300 font-medium text-xs md:text-sm flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <ArrowLeft className="h-4 w-4" /> Past Section
            </button>
          ) : (
            <div />
          )}

          {currentStep < totalSteps ? (
            <button
              type="button"
              id="wizard-next-btn"
              onClick={handleNextStep}
              className="py-2.5 px-5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs md:text-sm flex items-center gap-1.5 cursor-pointer transition-colors active:scale-[0.98] shadow-md shadow-blue-500/10"
            >
              Next details <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="submit"
              id="wizard-submit-btn"
              disabled={isSubmitting}
              className="py-3 px-6 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold text-xs md:text-sm flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 transition-all active:scale-[0.98] shadow-md shadow-blue-500/15"
            >
              {isSubmitting ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  Submitting Application...
                </>
              ) : (
                <>
                  Submit Application <Check className="h-4 w-4" />
                </>
              )}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
