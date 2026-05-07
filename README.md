# GIU Nexus — AI-Powered Career & Talent Platform

A full-stack MERN web application built for German International University's Software Engineering course (Spring 2026), taught by Dr. John Zaki.

GIU Nexus connects university students with internship and job opportunities through AI-powered features: automatic skill extraction from student bios, intelligent job classification, and personalized job recommendations using sentence embeddings.

## Team Members

| Name | Role |
|------|------|
| eyadazab1 | Team Lead / Core Backend |
| Ahmed Mohamed | Application Contributor |
| Aya Mohamed | JobPost Contributor |
| Aya eldabea | JobPost Contributor |
| omar-abdelhadi | User Contributor |
| ahmed salah | User Contributor |
| mohammed khaled | Application Contributor |


## Tech Stack

- **Frontend:** React, Axios
- **Backend:** Node.js, Express
- **Database:** MongoDB, Mongoose
- **AI Integration:** Hugging Face Inference API (Zero-shot classification, NER, Sentence Embeddings)
- **Auth:** JWT + bcryptjs

## Features

- Smart Job Listings with AI category classification
- AI Skill Extraction from student profile bios
- Personalized Job Recommendations via sentence embeddings
- Application Tracking (pending → shortlisted / rejected)
- Recruiter Dashboard with applicant management
- Admin Panel for recruiter approval and platform analytics

## Getting Started

### Prerequisites

- Node.js v18+
- MongoDB Atlas account (or local MongoDB)
- Hugging Face account (free API key)

### Installation

```bash
# Clone the repo
git clone https://github.com/your-org/giu-nexus.git
cd giu-nexus

# Install backend dependencies
cd backend
npm install

# Create your .env from the example
cp .env.example .env
# Fill in MONGO_URI, JWT_SECRET, HUGGINGFACE_API_KEY

# Start backend
npm run dev

# In a new terminal, install and start frontend
cd ../frontend
npm install
npm start
```

## Project Structure

```
giu-nexus/
├── backend/
│   ├── models/
│   │   ├── User.js
│   │   ├── JobPost.js
│   │   └── Application.js
│   ├── server.js
│   ├── .env.example
│   └── package.json
├── frontend/
│   └── (React app — Task 3)
├── .gitignore
└── README.md
```

## Milestones

- [x] **Task 1:** Repository setup, Git workflow, Mongoose schema design
- [ ] **Task 2:** Backend — Express, auth, RBAC, CRUD, Hugging Face integration
- [ ] **Task 3:** Frontend — React UI for all user flows

## Course Info

**Course:** Software Engineering, Spring 2026  
**Instructor:** Dr. John Zaki  
**University:** German International University (GIU)
