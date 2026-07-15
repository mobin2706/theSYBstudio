# theSYBstudio — Creative Studio Portal

![theSYBstudio Banner](https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1000&q=80)

Where creativity meets technology. **theSYBstudio** is a boundary-pushing creative collective specializing in brand identity, UI/UX design, web development, video production, and photography.

This repository contains the source code for the official theSYBstudio portfolio website and admin portal.

## 🚀 Features

- **Immersive 3D Frontend:** Built with raw HTML/CSS/JS using **Three.js** and **GSAP** for cutting-edge floating particle fields, custom magnetic cursors, and WebGL animations.
- **Responsive Design:** Fully responsive fluid typography, flexbox grids, and touch-device optimizations.
- **Node.js & Express Backend:** Secure API powering authentication, contact forms, portfolio management, and dynamic gallery loading.
- **In-Memory Database:** Powered by MongoDB Memory Server for instant, zero-config startup and sample data seeding during development.
- **Admin Dashboard:** Secure authentication flow (JWT) for admins to manage content.

## 🛠 Tech Stack

- **Frontend:** Vanilla JavaScript (ES6+), HTML5, CSS3
- **3D & Animations:** Three.js, GSAP (ScrollTrigger)
- **Backend:** Node.js, Express.js
- **Database:** MongoDB (Mongoose) / `mongodb-memory-server`
- **Security:** Helmet, CORS, Express-Rate-Limit, bcrypt, JWT

## 🏁 Getting Started

These instructions will get you a copy of the project up and running on your local machine for development and testing purposes.

### Prerequisites

Ensure you have **Node.js** (v16 or higher) installed on your system.

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/mobin2706/theSYBstudio.git
   cd theSYBstudio
   ```

2. **Install backend dependencies**
   ```bash
   cd backend
   npm install
   ```

3. **Start the Development Server**
   ```bash
   npm start
   ```

4. **View the Application**
   Open your browser and navigate to:
   `http://localhost:5001`

*(Note: The application dynamically seeds sample data in an in-memory MongoDB instance on startup, so it's ready to use immediately!)*

## 📂 Project Structure

```text
theSYBstudio/
├── frontend/                 # Client-side files
│   ├── css/                  # Stylesheets (syb.css, login.css)
│   ├── js/                   # Main JS and 3D Animations
│   │   ├── animations/       # Modular Three.js scripts
│   │   ├── api.js            # API Fetch abstractions
│   │   └── ...               
│   ├── index.html            # Main Dashboard & Portfolio
│   └── login.html            # Admin / Guest Login Entry
└── backend/                  # Server-side logic (Node/Express)
    ├── config/               # DB Connection & Config
    ├── controllers/          # API Route Controllers
    ├── middleware/           # Auth, Upload, Error Handling
    ├── models/               # Mongoose DB Schemas
    ├── routes/               # API Endpoints
    ├── uploads/              # Dynamic Image/Video Uploads
    └── server.js             # Express Server Entry Point
```

## 📝 License

© 2024 theSYBstudio. All rights reserved. Crafted with obsessive attention to detail.
