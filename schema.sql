-- ==========================================
-- Job Application Portal Database Schema
-- Target Database: MySQL 8.x
-- Author: Senior Full Stack Developer & Architect
-- Description: Core schema design with constraints, indices, and support for admin users.
-- ==========================================

CREATE DATABASE IF NOT EXISTS `job_portal_db` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `job_portal_db`;

-- 1. Candidates & Applications Table
CREATE TABLE IF NOT EXISTS `applications` (
  `id` VARCHAR(36) NOT NULL,
  
  -- Personal Info
  `full_name` VARCHAR(100) NOT NULL,
  `email` VARCHAR(100) NOT NULL,
  `mobile_number` VARCHAR(20) NOT NULL,
  `date_of_birth` DATE NOT NULL,
  `gender` VARCHAR(15) NOT NULL,
  `address` TEXT NOT NULL,
  `city` VARCHAR(50) NOT NULL,
  `state` VARCHAR(50) NOT NULL,
  `pincode` VARCHAR(10) NOT NULL,
  
  -- Education Info
  `highest_qualification` VARCHAR(100) NOT NULL,
  `university` VARCHAR(150) NOT NULL,
  `passing_year` INT NOT NULL,
  `cgpa_percentage` VARCHAR(10) NOT NULL,
  
  -- Experience Info
  `is_experienced` TINYINT(1) NOT NULL DEFAULT 0, -- 0 for Fresher, 1 for Experienced
  `company_name` VARCHAR(150) NULL,
  `designation` VARCHAR(100) NULL,
  `experience_years` DECIMAL(4,2) NULL,
  
  -- Skills Info
  `technical_skills` TEXT NOT NULL, -- Stored as comma-separated list
  `soft_skills` TEXT NOT NULL,      -- Stored as comma-separated list
  
  -- Application Details
  `position_applied_for` VARCHAR(100) NOT NULL,
  `expected_salary` VARCHAR(30) NOT NULL,
  `notice_period` VARCHAR(30) NOT NULL,
  `preferred_location` VARCHAR(100) NOT NULL,
  
  -- Uploaded Documents
  `resume_name` VARCHAR(255) NOT NULL,
  `resume_path` VARCHAR(512) NOT NULL,
  `photo_name` VARCHAR(255) NULL,
  `photo_path` VARCHAR(512) NULL,
  
  -- Meta Information
  `status` ENUM('New', 'Under Review', 'Interview Scheduled', 'Selected', 'Rejected') NOT NULL DEFAULT 'New',
  `submission_date` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `notes` TEXT NULL,
  
  PRIMARY KEY (`id`),
  INDEX `idx_status` (`status`),
  INDEX `idx_position` (`position_applied_for`),
  INDEX `idx_submission` (`submission_date`),
  UNIQUE KEY `uq_email_position` (`email`, `position_applied_for`) -- Prevents duplicate duplicate applications for same post
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Secure Admin Users Table (For login & session authentication)
CREATE TABLE IF NOT EXISTS `admins` (
  `id` INT AUTO_INCREMENT,
  `username` VARCHAR(50) NOT NULL UNIQUE,
  `email` VARCHAR(100) NOT NULL UNIQUE,
  `password_hash` VARCHAR(255) NOT NULL, -- SHA-256 or bcrypt hash
  `full_name` VARCHAR(100) NOT NULL,
  `role` VARCHAR(20) NOT NULL DEFAULT 'Recruiter',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_username` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Application Action Log / History (For tracking state changes)
CREATE TABLE IF NOT EXISTS `application_status_logs` (
  `id` INT AUTO_INCREMENT,
  `application_id` VARCHAR(36) NOT NULL,
  `previous_status` VARCHAR(30) NULL,
  `new_status` VARCHAR(30) NOT NULL,
  `changed_by` VARCHAR(50) NOT NULL, -- username of admin
  `notes` TEXT NULL,
  `changed_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  FOREIGN KEY (`application_id`) REFERENCES `applications` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==========================================
-- SEED SAMPLE INTEGRITY DATA
-- Default Admin credentials: admin / Admin@TalentFlow2026
-- Hashed using bcrypt or SHA-256 as required
-- ==========================================
INSERT INTO `admins` (`username`, `email`, `password_hash`, `full_name`, `role`)
VALUES ('admin', 'hr@talentflow.com', '$2b$10$UoWbXJtG3570F0c43QfKeO2Zf0C4B82J6m4IeA1E6wV9PehYgSka2', 'Chief HR Manager', 'Administrator')
ON DUPLICATE KEY UPDATE `username`=`username`;
