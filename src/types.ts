export type ApplicationStatus = 'New' | 'Under Review' | 'Interview Scheduled' | 'Selected' | 'Rejected';

export interface PersonalInfo {
  fullName: string;
  email: string;
  mobileNumber: string;
  dateOfBirth: string;
  gender: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
}

export interface EducationInfo {
  highestQualification: string;
  university: string;
  passingYear: string;
  cgpaPercentage: string;
}

export interface ExperienceInfo {
  isExperienced: boolean; // false = Fresher, true = Experienced
  companyName: string;
  designation: string;
  experienceYears: string;
}

export interface SkillsInfo {
  technicalSkills: string; // Comma-separated or tags string
  softSkills: string; // Comma-separated or tags string
}

export interface ApplicationDetails {
  positionAppliedFor: string;
  expectedSalary: string;
  noticePeriod: string;
  preferredLocation: string;
}

export interface DocumentsInfo {
  resumePath?: string;
  resumeName?: string;
  photoPath?: string;
  photoName?: string;
}

export interface JobApplication {
  id: string; // Unique string identifier
  personalInfo: PersonalInfo;
  educationInfo: EducationInfo;
  experienceInfo: ExperienceInfo;
  skillsInfo: SkillsInfo;
  applicationDetails: ApplicationDetails;
  documentsInfo: DocumentsInfo;
  status: ApplicationStatus;
  submissionDate: string; // ISO string or formatted date
  notes?: string; // Optional screening notes
}

export interface DashboardStats {
  totalApplications: number;
  newApplications: number;
  selectedCandidates: number;
  rejectedCandidates: number;
  underReviewApplications: number;
  interviewScheduledApplications: number;
  positionStats: { [position: string]: number };
  statusStats: { [status: string]: number };
  timelineStats: { date: string; count: number }[];
}
