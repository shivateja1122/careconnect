-- CareConnect Database Setup
-- Run this in MySQL to create the database and tables

CREATE DATABASE IF NOT EXISTS careconnect;
USE careconnect;

CREATE TABLE users (
  userId INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('NGO','Volunteer') NOT NULL,
  location VARCHAR(100),
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE requests (
  requestId INT AUTO_INCREMENT PRIMARY KEY,
  orgId INT NOT NULL,
  category VARCHAR(50) NOT NULL,
  title VARCHAR(100) NOT NULL,
  description TEXT NOT NULL,
  quantity INT NOT NULL,
  urgencyLevel ENUM('Low','Medium','High') NOT NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (orgId) REFERENCES users(userId) ON DELETE CASCADE
);

CREATE TABLE donations (
  donationId INT AUTO_INCREMENT PRIMARY KEY,
  requestId INT NOT NULL,
  donorId INT NOT NULL,
  donationType ENUM('Money','Item') NOT NULL,
  status VARCHAR(50) DEFAULT 'Pending',
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (requestId) REFERENCES requests(requestId) ON DELETE CASCADE,
  FOREIGN KEY (donorId) REFERENCES users(userId) ON DELETE CASCADE
);

CREATE TABLE events (
  eventId INT AUTO_INCREMENT PRIMARY KEY,
  creatorId INT NOT NULL,
  title VARCHAR(100) NOT NULL,
  description TEXT NOT NULL,
  date DATE NOT NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (creatorId) REFERENCES users(userId) ON DELETE CASCADE
);

-- Track event participants
CREATE TABLE IF NOT EXISTS event_participants (
  id INT AUTO_INCREMENT PRIMARY KEY,
  eventId INT NOT NULL,
  userId INT NOT NULL,
  joinedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_event_user (eventId, userId),
  FOREIGN KEY (eventId) REFERENCES events(eventId) ON DELETE CASCADE,
  FOREIGN KEY (userId) REFERENCES users(userId) ON DELETE CASCADE
);