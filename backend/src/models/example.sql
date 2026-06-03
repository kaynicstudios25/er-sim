-- Users table: stores user information
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(255) UNIQUE NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  university VARCHAR(255),
  role VARCHAR(50) NOT NULL CHECK (role IN ('student', 'preceptor', 'admin')),
  password_hash VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Mock patients table: stores patient case information
CREATE TABLE patients (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  age INTEGER,
  gender VARCHAR(50),
  chief_complaint TEXT,
  medical_history JSONB,
  medications JSONB,
  allergies JSONB,
  case_description TEXT,
  complexity_level VARCHAR(50) CHECK (complexity_level IN ('beginner', 'intermediate', 'advanced')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Interactions/Conversations: links students and patients
CREATE TABLE interactions (
  id SERIAL PRIMARY KEY,
  student_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  patient_id INTEGER NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  preceptor_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  status VARCHAR(50) DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'completed', 'reviewed')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Student replies: stores student responses in the interaction
CREATE TABLE student_replies (
  id SERIAL PRIMARY KEY,
  interaction_id INTEGER NOT NULL REFERENCES interactions(id) ON DELETE CASCADE,
  student_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  response_text TEXT NOT NULL,
  assessment JSONB,
  diagnosis JSONB,
  treatment_plan JSONB,
  sequence_order INTEGER,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Patient replies: stores mock patient responses to student actions
CREATE TABLE patient_replies (
  id SERIAL PRIMARY KEY,
  interaction_id INTEGER NOT NULL REFERENCES interactions(id) ON DELETE CASCADE,
  student_reply_id INTEGER NOT NULL REFERENCES student_replies(id) ON DELETE CASCADE,
  response_text TEXT NOT NULL,
  patient_status JSONB,
  vital_signs JSONB,
  symptoms_update JSONB,
  sequence_order INTEGER,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Preceptor responses: stores feedback from preceptors
CREATE TABLE preceptor_responses (
  id SERIAL PRIMARY KEY,
  interaction_id INTEGER NOT NULL REFERENCES interactions(id) ON DELETE CASCADE,
  preceptor_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  student_reply_id INTEGER NOT NULL REFERENCES student_replies(id) ON DELETE CASCADE,
  feedback_text TEXT,
  rating INTEGER CHECK (rating >= 1 AND rating <= 5),
  strengths JSONB,
  areas_for_improvement JSONB,
  suggestions JSONB,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance
CREATE INDEX idx_interactions_student_id ON interactions(student_id);
CREATE INDEX idx_interactions_patient_id ON interactions(patient_id);
CREATE INDEX idx_interactions_preceptor_id ON interactions(preceptor_id);
CREATE INDEX idx_student_replies_interaction_id ON student_replies(interaction_id);
CREATE INDEX idx_student_replies_student_id ON student_replies(student_id);
CREATE INDEX idx_patient_replies_interaction_id ON patient_replies(interaction_id);
CREATE INDEX idx_patient_replies_student_reply_id ON patient_replies(student_reply_id);
CREATE INDEX idx_preceptor_responses_interaction_id ON preceptor_responses(interaction_id);
CREATE INDEX idx_preceptor_responses_preceptor_id ON preceptor_responses(preceptor_id);
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_users_email ON users(email);
