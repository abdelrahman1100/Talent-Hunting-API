# Talent-Hunting 🧠🚀

A modern recruitment and talent management platform for companies and recruiters. Built with **NestJS**, **PostgreSQL**, and a modular architecture that supports both internal and external opportunity management.

---

## 🚦 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Project Structure](#project-structure)
- [Database Design](#database-design)
- [API Documentation](#api-documentation)
- [Postman Collection](#postman-collection)
- [License](#license)

---

## ✅ Features

### 👨‍💼 Admin
- Manage companies, departments, and categories
- Assign roles and privileges to users
- Centralized user and access control

### 🧑‍💼 Recruiter
- Create and update profiles
- Post opportunities (internally or externally)
- Apply to opportunities

### 🔐 Authentication
- User registration and login
- Access token & refresh token authentication
- Role-based route protection

---

## 🧰 Tech Stack

- **Framework**: [NestJS](https://nestjs.com/)
- **Database**: PostgreSQL with TypeORM
- **API Docs**: Swagger (OpenAPI)
- **Validation**: class-validator & class-transformer
- **Auth**: JWT (Access & Refresh tokens)

---

## ⚙️ Getting Started

### Prerequisites
- Node.js 18+
- PostgreSQL 12+
- npm or yarn

### Setup Instructions

```bash
# Clone the repo
git clone https://github.com/MEITS-TECH/Talent-Hunting.git
cd Talent-Hunting

# Install dependencies
npm install

# Setup environment variables
cp .env.example .env
# Fill in your DB credentials

# Start the server
npm run start:dev
