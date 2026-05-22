# GIU Nexus — AI-Powered Career & Talent Platform

A full-stack MERN web application built for German International University's Software Engineering course (Spring 2026), taught by Dr. John Zaki.

GIU Nexus connects university students with internship and job opportunities through AI-powered features: automatic skill extraction from student bios, intelligent job classification, and personalized job recommendations using sentence embeddings.

## Tech Stack

- **Frontend:** React, Axios, React Router v6
- **Backend:** Node.js, Express
- **Database:** MongoDB, Mongoose
- **AI Integration:** Hugging Face Inference API (Zero-shot classification, NER, Sentence Embeddings, Cover Letter Generation)
- **Auth:** JWT + bcryptjs

## Features

- Smart Job Listings with AI category classification
- AI Skill Extraction from student profile bios
- Personalized Job Recommendations via sentence embeddings
- **AI Cover Letter Suggestion** — generates a draft cover letter from the applicant's bio + job description
- Application Tracking (pending → shortlisted / rejected)
- Recruiter Dashboard with applicant management
- Admin Panel for recruiter approval, job management, user management, and platform analytics

## Getting Started

### Prerequisites

- Node.js v18+
- MongoDB Atlas account (or local MongoDB)
- Hugging Face account (free API key)

### Installation

```bash
# Clone the repo
git clone https://github.com/ahmedelnahas12/giu-nexus.git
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
│   ├── controllers/
│   ├── models/
│   │   ├── User.js
│   │   ├── JobPost.js
│   │   └── Application.js
│   ├── routes/
│   ├── middleware/
│   ├── services/
│   ├── utils/
│   ├── server.js
│   ├── .env.example
│   └── package.json
├── frontend/
│   └── src/
│       ├── components/
│       ├── context/
│       ├── pages/
│       ├── services/
│       └── App.jsx
├── .gitignore
└── README.md
```

## Milestones

- [x] **Milestone 1:** Repository setup, Git workflow, Mongoose schema design
- [x] **Milestone 2:** Backend — Express, auth, RBAC, CRUD, Hugging Face integration
- [x] **Milestone 3:** Frontend — React UI for all user flows

## Course Info

**Course:** Software Engineering, Spring 2026
**Instructor:** Dr. John Zaki
**University:** German International University (GIU)

## Contributors

- [eyadazab1](https://github.com/ahmedelnahas12/giu-nexus/commits?author=eyadazab1)
- [Ahmed Mohamed](https://github.com/ahmedelnahas12/giu-nexus/commits?author=ahmedelnahas12)
- [Aya Mohamed](https://github.com/ahmedelnahas12/giu-nexus/commits?author=aya-mohamed)
- [Aya Eldabea](https://github.com/ahmedelnahas12/giu-nexus/commits?author=aya-eldabea)
- [Omar Abdelhadi](https://github.com/ahmedelnahas12/giu-nexus/commits?author=omar-abdelhadi)
- [Ahmed Salah](https://github.com/ahmedelnahas12/giu-nexus/commits?author=ahmed-salah)
- [Mohammed Khaled](https://github.com/ahmedelnahas12/giu-nexus/commits?author=mohammed-khaled)
