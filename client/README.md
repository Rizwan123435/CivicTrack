# CivicTrack – Public Infrastructure Complaint & Resolution Platform

## Project Overview

CivicTrack is a full-stack web application designed to simplify public infrastructure complaint reporting and resolution. It enables citizens to report infrastructure issues and allows administrators to monitor, manage and resolve complaints efficiently.

The project is developed using the MERN stack, with Madanapalle as its initial implementation area.

## Features

### Citizen Module
- User registration and secure login
- Citizen dashboard
- Report public infrastructure complaints
- Upload complaint images
- Submit geographical location details
- Track complaint resolution status
- View previously submitted complaints

### Admin Module
- Secure administrator login
- Centralized admin dashboard
- View and manage complaints
- Update complaint status and priority
- Visualize complaint locations on an interactive map
- Monitor complaint analytics
- Delete complaints

## Technology Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| Vite | Frontend development environment |
| Bootstrap | User interface styling |
| Node.js | Backend runtime |
| Express.js | REST API development |
| MongoDB | Database |
| Mongoose | Database management |
| JWT | Authentication |
| bcryptjs | Password hashing |
| Multer | Image uploads |
| Leaflet | Interactive maps |
| Recharts | Data visualization |
| Axios | API communication |

## System Architecture

Citizen / Administrator
        |
    React Frontend
        |
    REST API
        |
  Node.js + Express.js
        |
     MongoDB

## Project Structure

    civictrack/
    ├── client/
    │   ├── public/
    │   ├── src/
    │   └── package.json
    ├── server/
    │   ├── middleware/
    │   ├── models/
    │   ├── routes/
    │   ├── scripts/
    │   ├── uploads/
    │   ├── server.js
    │   └── package.json
    ├── .gitignore
    └── README.md

## Installation and Setup

### Prerequisites

- Node.js
- npm
- MongoDB Atlas or local MongoDB
- Git

### 1. Clone the Repository

    git clone https://github.com/YOUR_USERNAME/CivicTrack.git
    cd CivicTrack

### 2. Configure the Backend

    cd server
    npm install

Create a `.env` file inside the server directory.

    PORT=5000
    MONGO_URI=your_mongodb_connection_string
    JWT_SECRET=your_secure_jwt_secret
    ADMIN_EMAIL=your_admin_email
    ADMIN_PASSWORD=your_secure_admin_password

### 3. Create an Administrator

    node scripts/createAdmin.js

### 4. Start the Backend

    npm run dev

Backend URL: http://localhost:5000

### 5. Start the Frontend

Open a new terminal from the project root.

    cd client
    npm install
    npm run dev

Frontend URL: http://localhost:5173

## Security Features

- JWT-based authentication
- Password hashing using bcryptjs
- Role-based access control
- Protected routes
- Environment-based configuration

## Future Enhancements

- Automated complaint assignment
- Email and SMS notifications
- Mobile application integration
- Multilingual support
- Advanced complaint analytics
- Integration with municipal authorities

## Project Objectives

- Improve public infrastructure management.
- Simplify citizen complaint reporting.
- Increase transparency in complaint resolution.
- Enable data-driven administrative decisions.
- Improve communication between citizens and authorities.

## Developer

**Shaik Rizwan Ahammed**

- B.Tech – Computer Science and Engineering
- Madanapalle Institute of Technology and Science (MITS)
- Aspiring Full Stack Web Developer

## Acknowledgements

Thanks to the faculty and mentors of MITS for their guidance and support during the development of this project.

---

Developed to support smarter, more transparent and citizen-friendly infrastructure management.
