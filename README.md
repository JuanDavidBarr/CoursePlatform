# 📚 Course Platform

A web-based course management system built with ASP.NET Core and Vanilla JavaScript, implementing Clean Architecture principles.

## 🏗️ Architecture

- **Backend**: ASP.NET Core 8.0 with Clean Architecture
- **Frontend**: HTML, CSS, Vanilla JavaScript
- **Database**: PostgreSQL
- **Authentication**: JWT + ASP.NET Core Identity
- **ORM**: Entity Framework Core

## 📁 Project Structure

```
CoursePlatform/
├── src/
│   ├── CoursePlatform.API/          # Presentation layer (Controllers, Program.cs)
│   ├── CoursePlatform.Application/  # Application logic (DTOs, Interfaces, Services)
│   ├── CoursePlatform.Domain/       # Domain entities and business rules
│   └── CoursePlatform.Infrastructure/ # Data access (EF Core, Repositories)
└── Frontend/                        # Frontend application
    ├── index.html                   # Login page
    ├── dashboard.html               # Course dashboard
    ├── course-detail.html           # Course details with lessons
    ├── css/
    └── js/
        ├── config.js                # API configuration
        ├── auth.js                  # Authentication handler
        ├── api.js                   # API calls wrapper
        ├── login.js
        ├── dashboard.js
        └── course-detail.js
```

## ✨ Features

### Authentication
- ✅ User registration and login
- ✅ JWT-based authentication
- ✅ Token stored in localStorage
- ✅ Protected routes

### Course Management
- ✅ Create, Read, Update, Delete courses
- ✅ Course status: Draft / Published
- ✅ Publish validation (requires at least 1 lesson)
- ✅ Filter courses by status
- ✅ Soft delete

### Lesson Management
- ✅ Create, Read, Update, Delete lessons
- ✅ Unique order validation per course
- ✅ Reorder lessons (move up/down)
- ✅ Automatic order suggestion

## 🚀 Getting Started

### Prerequisites

- [.NET 8.0 SDK](https://dotnet.microsoft.com/download/dotnet/8.0)
- [PostgreSQL](https://www.postgresql.org/download/) (version 12 or higher)
- A code editor (Visual Studio, VS Code, Rider, etc.)
- Live Server extension for VS Code (or any static file server for the frontend)

**OR** if using Docker:
- [Docker](https://www.docker.com/get-started) (version 20.10 or higher)
- [Docker Compose](https://docs.docker.com/compose/install/) (included with Docker Desktop)

---

## 🐳 Quick Start with Docker (Recommended)

The easiest way to run the entire application is using Docker Compose. This will set up the database, backend, and frontend with a single command.

### 1. Clone the Repository

```bash
git clone https://github.com/JuanDavidBarr/CoursePlatform.git
cd CoursePlatform
```

### 2. Run with Docker Compose

```bash
docker-compose up --build
```

That's it! The application will be ready in a few minutes.

### 3. Access the Application

- **Frontend:** http://localhost:8080
- **Backend API (Swagger):** http://localhost:5115/swagger
- **Database:** localhost:5433 (PostgreSQL)

### 4. What Docker Compose Does

- ✅ Creates a PostgreSQL database container
- ✅ Builds and runs the .NET API
- ✅ Applies database migrations automatically
- ✅ Builds and serves the frontend with Nginx
- ✅ Connects all services in a private network
- ✅ Persists database data in Docker volumes

### Docker Commands

```bash
# Start all services
docker-compose up

# Start in detached mode (background)
docker-compose up -d

# View logs
docker-compose logs -f

# View logs of a specific service
docker-compose logs -f backend

# Stop all services
docker-compose down

# Stop and remove database data
docker-compose down -v

# Rebuild after code changes
docker-compose up --build

# View running containers
docker ps
```

### Docker Architecture

The application consists of 3 Docker services:

1. **database** (PostgreSQL 15)
   - Port: 5433 → 5432
   - Volume: postgres_data (persists data)
   - Health check to ensure readiness

2. **backend** (ASP.NET Core API)
   - Port: 5115 → 8080
   - Auto-applies migrations on startup
   - Depends on database health

3. **frontend** (Nginx)
   - Port: 8080 → 80
   - Serves static HTML/CSS/JS files
   - Depends on backend

---

## 💻 Manual Setup (Without Docker)

### 1. Clone the Repository

```bash
git clone https://github.com/JuanDavidBarr/CoursePlatform.git
cd CoursePlatform
```

### 2. Configure the Database

#### Create a PostgreSQL Database

```sql
CREATE DATABASE courseplatform;
```

Or use an existing database.

#### Configure Connection String

Copy the example configuration file:

```bash
cp src/CoursePlatform.API/appsettings.Example.json src/CoursePlatform.API/appsettings.Development.json
```

Edit `src/CoursePlatform.API/appsettings.Development.json` with your database credentials:

```json
{
  "Logging": {
    "LogLevel": {
      "Default": "Information",
      "Microsoft.AspNetCore": "Warning"
    }
  },
  "ConnectionStrings": {
    "DefaultConnection": "Host=localhost;Port=5432;Database=courseplatform;Username=your_user;Password=your_password"
  },
  "Jwt": {
    "Key": "YourSuperSecretKeyMinimum32Characters!!",
    "Issuer": "CoursePlatformAPI",
    "Audience": "CoursePlatformClient",
    "ExpireMinutes": 60
  }
}
```

**Important:** 
- Replace `your_user` and `your_password` with your PostgreSQL credentials
- The JWT Key must be at least 32 characters long
- Never commit `appsettings.Development.json` to Git (already in `.gitignore`)

### 3. Apply Database Migrations

Navigate to the API project folder and run:

```bash
cd src/CoursePlatform.API

# Apply migrations
dotnet ef database update --project ../CoursePlatform.Infrastructure --startup-project .
```

This will create all necessary tables:
- AspNetUsers, AspNetRoles (Identity tables)
- Courses
- Lessons

### 4. Run the Backend API

From the API project folder:

```bash
dotnet run
```

Or to avoid HTTPS redirects in development:

```bash
dotnet run --urls="http://localhost:5115"
```

The API will be available at: `http://localhost:5115`

You can test it with Swagger: `http://localhost:5115/swagger`

### 5. Run the Frontend

#### Option A: Using VS Code Live Server

1. Open the `Frontend` folder in VS Code
2. Right-click on `index.html`
3. Select "Open with Live Server"

The frontend will open at: `http://127.0.0.1:5500` (or similar)

#### Option B: Using any HTTP server

```bash
cd Frontend
python -m http.server 8080
```

Access: `http://localhost:8080`

### 6. Configure Frontend API URL (if needed)

If your backend is running on a different port, edit `Frontend/js/config.js`:

```javascript
const API_CONFIG = {
    BASE_URL: 'http://localhost:YOUR_PORT/api',
    // ...
};
```

## 👤 Test User

The application doesn't include seed data. To test:

1. Open the frontend (`http://localhost:5500` or your Live Server URL)
2. Click on "Registrarse" (Register)
3. Create a test user:
   - Email: `test@example.com`
   - Password: `Test123` (minimum 6 characters)
4. Log in with your credentials

## 📝 API Endpoints

### Authentication
- `POST /api/Auth/register` - Register new user
- `POST /api/Auth/login` - Login and get JWT token

### Courses
- `GET /api/Courses` - Get all courses
- `GET /api/Courses/{id}` - Get course by ID
- `GET /api/Courses/{id}/with-lessons` - Get course with lessons
- `GET /api/Courses/{id}/summary` - Get course summary
- `POST /api/Courses` - Create course
- `PUT /api/Courses/{id}` - Update course
- `DELETE /api/Courses/{id}` - Delete course (soft delete)
- `POST /api/Courses/{id}/publish` - Publish course

### Lessons
- `GET /api/Lessons` - Get all lessons
- `GET /api/Lessons/{id}` - Get lesson by ID
- `GET /api/Lessons/course/{courseId}` - Get lessons by course
- `POST /api/Lessons` - Create lesson
- `PUT /api/Lessons/{id}` - Update lesson
- `DELETE /api/Lessons/{id}` - Delete lesson (soft delete)
- `POST /api/Lessons/reorder` - Reorder lessons

## 🔐 Security

- Passwords are hashed using ASP.NET Core Identity
- JWT tokens expire after 60 minutes (configurable)
- Sensitive data is stored in `appsettings.Development.json` (not in Git)
- CORS configured for development (adjust for production)
- All course and lesson endpoints require authentication

## 🧪 Testing the Application

1. **Register a user** on the login page
2. **Create a course** with Draft status
3. **Add lessons** to the course (at least 1)
4. **Reorder lessons** using the up/down buttons
5. **Publish the course** (only works if it has lessons)
6. **Filter courses** by status (Draft/Published)
7. **Edit and delete** courses and lessons

## 🛠️ Technologies Used

### Backend
- ASP.NET Core 8.0
- Entity Framework Core 8.0
- PostgreSQL (Npgsql)
- ASP.NET Core Identity
- JWT Authentication

### Frontend
- Vanilla JavaScript (ES6+)
- HTML5
- CSS3
- Fetch API

## 📦 NuGet Packages

- Microsoft.EntityFrameworkCore (8.0.0)
- Npgsql.EntityFrameworkCore.PostgreSQL (8.0.0)
- Microsoft.AspNetCore.Identity.EntityFrameworkCore (8.0.0)
- Microsoft.AspNetCore.Authentication.JwtBearer (8.0.0)
- Microsoft.EntityFrameworkCore.Tools (8.0.0)

## 🐛 Troubleshooting

### Migration Error: "No executable found matching command 'dotnet-ef'"

Install EF Core tools globally:

```bash
dotnet tool install --global dotnet-ef --version 8.0.0
```

### Backend Error: "Connection refused" or database errors

- Verify PostgreSQL is running
- Check the connection string in `appsettings.Development.json`
- Ensure the database exists
- Run migrations again

### Frontend Error: "Failed to fetch" or CORS errors

- Ensure the backend is running on `http://localhost:5115`
- Check that CORS is enabled in `Program.cs` (already configured)
- Verify the API URL in `Frontend/js/config.js`

### Authentication Error: "Invalid token"

- Token may have expired (60 minutes)
- Log out and log in again to get a new token
- Clear localStorage: `localStorage.clear()`

## 📄 License

This project is for academic purposes.

## 👨‍💻 Author

Juan David Barrera - [GitHub](https://github.com/JuanDavidBarr)
