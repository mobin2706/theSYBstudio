# theSYBstudio Backend API

Built with Node.js, Express, and MongoDB.

## Features Requirements Fulfilled:
- Authentication System (JWT, Bcrypt, Admin/User roles)
- Full API Endpoints (CRUD) across 4 standard models: `User`, `Project`, `Testimonial`, `ContactMessage`
- Clean MVC Architecture (models, controllers, routes, middleware, config, utils)
- Express Router with Joi validation potential (structured ready)
- Security: Helmet, Express-Rate-Limit, CORS
- Uploads: File uploading enabled via Multer for portfolio & testimonial images
- API Docs: Built-in Swagger documentation

## Prerequisites
- Node.js (v18+)
- MongoDB connection string (local or MongoDB Atlas)

## Setup Instructions

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Environment Variables**
   Duplicate `.env.example` to a new file named `.env`.
   ```bash
   cp .env.example .env
   ```
   **IMPORTANT:** Update `MONGO_URI` inside `.env` with your actual MongoDB connection string! And update `JWT_SECRET` with any secure string.

3. **Start the Server**
   ```bash
   # Development mode (auto-reload)
   npm run dev

   # Production mode
   npm start
   ```

## Documentation
Once the server is running, you can view the API documentation natively via Swagger at:
[http://localhost:5000/api-docs](http://localhost:5000/api-docs)

## Sample API Flow

1. Create a User via `POST /api/v1/auth/register`
   ```json
   {
     "name": "Admin",
     "email": "admin@syb.com",
     "password": "password123",
     "role": "admin"
   }
   ```
2. Get the returned `token` from the response. Use it in the `Authorization` header as `Bearer <token>` in subsequent requests.
3. Test the contact endpoint from your frontend `syb.html` by submitting to `POST /api/v1/contact`.

## Directory Structure
- `config/` : DB configuration
- `controllers/` : Route logic
- `docs/` : Swagger definitions
- `middleware/` : Security and Upload interceptors
- `models/` : Mongoose Schemas
- `routes/` : Express Routers mapped to controllers
- `utils/` : Helper classes like the JSON `apiResponse` standardizer
- `uploads/` : Destination for user uploaded files
