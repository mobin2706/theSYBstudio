<div align="center">
  <h1>theSYBstudio — Creative Studio Portal</h1>
  <p><strong>Where creativity meets technology.</strong></p>
  
  <p>
    <img src="https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js" />
    <img src="https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white" alt="Express" />
    <img src="https://img.shields.io/badge/Three.js-000000?style=for-the-badge&logo=threedotjs&logoColor=white" alt="Three.js" />
    <img src="https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white" alt="HTML5" />
    <img src="https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white" alt="CSS3" />
  </p>

  <img src="https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1200&q=80" alt="theSYBstudio Banner" width="100%" style="border-radius: 8px;" />
</div>

<br />

## 📖 Overview

**theSYBstudio** is a boundary-pushing creative collective specializing in brand identity, UI/UX design, web development, video production, and photography. 

This repository contains the complete source code for our official portfolio website and secure administration portal. It bridges the gap between high-end digital aesthetics (using WebGL and 3D rendering) and a robust, scalable backend architecture.

---

## ✨ Key Features

### 🖥 Frontend (Client-Side)
- **Immersive 3D Experiences:** Powered by **Three.js** and **GSAP**, featuring interactive floating particle fields, responsive geometric hero animations, and custom magnetic cursors.
- **Performance Optimized:** Includes conditional rendering based on device capabilities. Complex 3D canvases and custom cursors are automatically suspended on touch devices (mobile/tablets) and when scrolled out of view to preserve battery life and CPU/GPU usage.
- **Fluid Responsive Design:** Utilizes CSS Grid, Flexbox, and fluid typography (`clamp()`) to ensure a flawless experience across ultra-wide monitors, tablets, and smartphones.
- **Dynamic Content:** Portfolios, testimonials, and galleries are dynamically fetched from the REST API.

### ⚙️ Backend (Server-Side)
- **Robust REST API:** Built with **Node.js** and **Express.js**, providing secure endpoints for authentication, project management, gallery uploads, and contact forms.
- **Secure Authentication:** Implements industry-standard JSON Web Tokens (JWT) and `bcrypt` password hashing for secure admin access.
- **Automated In-Memory Database:** Powered by `mongodb-memory-server`, allowing the application to instantly spin up a local MongoDB instance and seed sample data automatically—requiring absolutely zero database configuration to run locally!
- **Enhanced Security:** Hardened with `helmet` for HTTP headers, `cors` for cross-origin resource sharing, and `express-rate-limit` to prevent brute-force attacks.

---

## 🛠 Technology Stack

| Category | Technologies |
| :--- | :--- |
| **Frontend** | HTML5, CSS3, Vanilla JavaScript (ES6+) |
| **Animations & 3D** | Three.js, GSAP, ScrollTrigger |
| **Backend Framework** | Node.js, Express.js |
| **Database** | MongoDB, Mongoose, `mongodb-memory-server` |
| **Authentication** | JWT (JSON Web Tokens), bcrypt |
| **File Uploads** | Multer |
| **Documentation** | Swagger UI (`yamljs`) |

---

## 🚀 Getting Started

Follow these step-by-step instructions to get a local copy of the project up and running for development and testing.

### Prerequisites
- **Node.js:** Ensure you have Node.js (v16.x or higher) installed.
- **Git:** Version control system to clone the repository.

### 1. Clone the Repository
```bash
git clone https://github.com/mobin2706/theSYBstudio.git
cd theSYBstudio
```

### 2. Install Dependencies
The application dependencies are localized in the `backend` directory.
```bash
cd backend
npm install
```

### 3. Configure Environment Variables
Create a `.env` file in the `backend` directory (or copy the example file) and add the following variables:
```env
PORT=5001
NODE_ENV=development
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRE=30d
USE_MEMORY_DB=true
```
*(Note: Setting `USE_MEMORY_DB=true` bypasses the need for an external MongoDB URI and automatically seeds the database with sample data).*

### 4. Start the Application
You can run the server in either development or production mode.

**Development Mode (Auto-restarts on changes):**
```bash
npm run dev
```

**Production Mode:**
```bash
npm start
```

### 5. View the Application
Open your web browser and navigate to:
👉 **[http://localhost:5001](http://localhost:5001)**

---

## 📁 Project Architecture

A high-level overview of the repository's directory structure:

```text
theSYBstudio/
├── frontend/                   # 🎨 Client-side application
│   ├── css/                    # Cascading Style Sheets
│   │   ├── login.css           # Authentication portal styling
│   │   └── syb.css             # Main portfolio & layout styling
│   ├── js/                     # JavaScript logic
│   │   ├── animations/         # Modular Three.js & GSAP scripts
│   │   ├── api.js              # REST API abstractions and fetch logic
│   │   ├── login.js            # Authentication logic
│   │   └── syb.js              # Main application initialization
│   ├── index.html              # Main Portfolio Dashboard
│   └── login.html              # Admin / Guest Authentication Portal
│
└── backend/                    # ⚙️ Server-side application
    ├── config/                 # Database connection configurations
    ├── controllers/            # Route controllers (Auth, Projects, Gallery, etc.)
    ├── data/                   # JSON sample data for automatic seeding
    ├── docs/                   # Swagger OpenAPI documentation
    ├── middleware/             # Custom Express middlewares (Auth, Error Handler)
    ├── models/                 # Mongoose database schemas
    ├── routes/                 # Express API route definitions
    ├── uploads/                # Local directory for file/image uploads
    ├── package.json            # Node.js dependencies and scripts
    ├── seeder.js               # Database seeding utility script
    └── server.js               # Application entry point
```

---

## 🔐 API Documentation (Swagger)

The backend provides a comprehensive, interactive API documentation interface. Once the server is running, you can explore and test all API endpoints directly from your browser by navigating to:

👉 **[http://localhost:5001/api-docs](http://localhost:5001/api-docs)**

---

## 📝 License & Copyright

© 2024 **theSYBstudio**. All rights reserved. 

Crafted with obsessive attention to detail. This codebase is provided for portfolio demonstration purposes.
