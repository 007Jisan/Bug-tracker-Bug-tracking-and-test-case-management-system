<div align="center">
<img width="1883" height="885" alt="image" src="https://github.com/user-attachments/assets/aa8b8c48-16a0-4a4f-9d46-f3017530d37f" />
<img width="1912" height="913" alt="image" src="https://github.com/user-attachments/assets/34c41507-b8a0-4261-b70f-bdceb8faacf4" />
<img width="1555" height="622" alt="image" src="https://github.com/user-attachments/assets/0e57203e-f157-4179-90df-0b06d8ec667e" />
<img width="1917" height="893" alt="image" src="https://github.com/user-attachments/assets/27f23ddd-9774-4d30-b495-47f9ecfe1ac6" />




# 🐞 Bug Tracking & Test Management System

### A centralized MERN-stack platform for QA teams and developers to manage test cases, execute test runs, and track defects in real time.

![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![Express.js](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)

</div>

---

## 📑 Table of Contents

- [About the Project](#-about-the-project)
- [Key Features](#-key-features)
- [System Architecture & Tech Stack](#-system-architecture--tech-stack)
- [User Roles & Permissions](#-user-roles--permissions)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [API Endpoints Summary](#-api-endpoints-summary)
- [Future Enhancements](#-future-enhancements)
- [License](#-license)
- [Author](#-author)

---

## 📖 About the Project

**Bug Tracking & Test Management System** is a full-stack web application built with the **MERN stack**. It provides a single, centralized platform where **Quality Assurance (QA) teams** and **developers** can collaborate effectively throughout the software testing lifecycle.

With this system you can:

- 🧪 Create and organize **test cases** with pre-conditions and expected results
- ▶️ **Execute** test cases and track execution progress
- 🐛 Report and track **bugs/defects** with severity and priority
- 📋 Manage bug workflow on a **Jira-style Kanban board**
- 💬 Collaborate through **real-time comments** and **@mentions**
- 🔔 Stay updated with **in-app and email notifications**
- 🕵️ Maintain a complete **audit trail** of every change
- 📄 Export **reports** as PDF or CSV/Excel

---

## ✨ Key Features

### 1. 🔐 Authentication & Security
- Secure **signup / login** flow
- **JWT**-based session control (stateless authentication)
- Password hashing with **bcrypt.js**
- **Role-Based Access Control (RBAC)** with four roles: Admin, Project Manager, Tester, Developer
- Protected routes on both frontend and backend

### 2. 📁 Project Management
- Create, edit, and delete projects
- Assign **testers** and **developers** to each project
- Project-level isolation of test cases, bugs, and reports

### 3. 🧪 Test Case Management
- Create, edit, and organize test cases
- Add **pre-conditions**, steps, and **expected results**
- Group and filter test cases by project/module

### 4. ▶️ Test Plan & Execution
- Execute test cases and mark them as **Pass / Fail / Blocked**
- Track **execution progress (%)** per project / test plan
- **Auto-generate bug reports** directly from failed test cases
- Attach screenshots/proof of failure

### 5. 🐞 Bug / Defect Tracking
- Report bugs with detailed description, steps to reproduce, and attachments
- **Severity:** `Critical` · `High` · `Medium` · `Low`
- **Priority:** `P1` · `P2` · `P3` · `P4`
- Update bug status through its lifecycle
- **Jira-style Drag-and-Drop Kanban Board** with columns:

  | Open | In Progress | Fixed | Retest | Reopened | Closed |
  |------|-------------|-------|--------|----------|--------|

### 6. 💬 Comments & Collaboration
- **Real-time commenting** on bugs
- Edit or delete your **own** comments
- **@mention** teammates with automatic notifications

### 7. 🔔 Notifications
- **In-app notifications** (bell icon with unread count)
- **Automated email alerts** (via Nodemailer) for:
  - Bug assignments
  - Status changes
  - @mentions

### 8. 🕵️ Activity Log & Audit Trail
- **Bug-level history:** who changed what, and when
- **System-wide audit log** for admins
- Full transparency and accountability

### 9. 📊 Reports & Export
- Export **bug summary reports** as **PDF** (jsPDF + autotable)
- Export data as **CSV / Excel**

### 10. ☁️ Image / Proof Uploads
- Upload screenshots and proofs using **Multer**
- Stored securely on **Cloudinary**

---

## 🏗️ System Architecture & Tech Stack

```
┌──────────────────┐      HTTPS / REST       ┌──────────────────┐      Mongoose      ┌──────────────┐
│  React Frontend  │ ──────────────────────► │ Express + Node   │ ─────────────────► │   MongoDB    │
│  (Tailwind CSS)  │ ◄────────────────────── │   REST API       │ ◄───────────────── │              │
└──────────────────┘        JSON + JWT       └───────┬──────────┘                    └──────────────┘
                                                     │
                                     ┌───────────────┴───────────────┐
                                     ▼                               ▼
                              ┌─────────────┐                 ┌─────────────┐
                              │ Cloudinary  │                 │ Nodemailer  │
                              │ (Uploads)   │                 │ (Emails)    │
                              └─────────────┘                 └─────────────┘
```

| Layer              | Technologies |
|--------------------|--------------|
| **Frontend**       | React.js, React Router, Tailwind CSS, Lucide Icons, React Hot Toast, SweetAlert2, @hello-pangea/dnd (Kanban), jsPDF & jspdf-autotable (PDF export) |
| **Backend**        | Node.js, Express.js, RESTful APIs, Multer, Cloudinary, Nodemailer |
| **Database**       | MongoDB, Mongoose ODM |
| **Authentication** | JSON Web Tokens (JWT), bcrypt.js |

---

## 👥 User Roles & Permissions

| Feature / Action                     | 👑 Admin | 🧑‍💼 Project Manager | 🧪 Tester | 💻 Developer |
|--------------------------------------|:-------:|:-------------------:|:--------:|:-----------:|
| Manage users & roles                 | ✅ | ❌ | ❌ | ❌ |
| Create / edit / delete projects      | ✅ | ✅ | ❌ | ❌ |
| Assign team members to projects      | ✅ | ✅ | ❌ | ❌ |
| Create / edit test cases             | ✅ | ✅ | ✅ | ❌ |
| Execute test cases                   | ✅ | ✅ | ✅ | ❌ |
| Report bugs                          | ✅ | ✅ | ✅ | ✅ |
| Update bug status (Kanban)           | ✅ | ✅ | ✅ (Retest/Reopen/Close) | ✅ (In Progress/Fixed) |
| Assign bugs                          | ✅ | ✅ | ❌ | ❌ |
| Comment & @mention                   | ✅ | ✅ | ✅ | ✅ |
| View bug-level activity log          | ✅ | ✅ | ✅ | ✅ |
| View system-wide audit trail         | ✅ | ❌ | ❌ | ❌ |
| Export reports (PDF / CSV)           | ✅ | ✅ | ✅ | ❌ |

> 📝 *Adjust this matrix to match your exact RBAC implementation.*

---

## 📂 Project Structure

```
bug-tracking-system/
│
├── client/                         # React Frontend
│   ├── public/
│   ├── src/
│   │   ├── assets/                 # Images, logos
│   │   ├── components/             # Reusable UI components
│   │   │   ├── common/             # Navbar, Sidebar, Loader, Modal
│   │   │   ├── bugs/               # BugCard, BugForm, KanbanBoard
│   │   │   ├── testcases/          # TestCaseForm, ExecutionPanel
│   │   │   └── notifications/      # NotificationBell, NotificationList
│   │   ├── context/                # AuthContext, ThemeContext
│   │   ├── hooks/                  # Custom React hooks
│   │   ├── pages/                  # Route-level pages
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Projects.jsx
│   │   │   ├── TestCases.jsx
│   │   │   ├── TestExecution.jsx
│   │   │   ├── BugBoard.jsx
│   │   │   ├── BugDetails.jsx
│   │   │   ├── Reports.jsx
│   │   │   └── AuditLog.jsx
│   │   ├── routes/                 # ProtectedRoute, RoleRoute
│   │   ├── services/               # Axios instance & API calls
│   │   ├── utils/                  # Helpers (PDF export, formatters)
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env
│   ├── package.json
│   └── tailwind.config.js
│
├── server/                         # Node + Express Backend
│   ├── config/
│   │   ├── db.js                   # MongoDB connection
│   │   ├── cloudinary.js           # Cloudinary config
│   │   └── mailer.js               # Nodemailer transporter
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── userController.js
│   │   ├── projectController.js
│   │   ├── testCaseController.js
│   │   ├── executionController.js
│   │   ├── bugController.js
│   │   ├── commentController.js
│   │   ├── notificationController.js
│   │   ├── activityController.js
│   │   └── reportController.js
│   ├── middleware/
│   │   ├── authMiddleware.js       # JWT verification
│   │   ├── roleMiddleware.js       # RBAC checks
│   │   ├── uploadMiddleware.js     # Multer + Cloudinary
│   │   └── errorMiddleware.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Project.js
│   │   ├── TestCase.js
│   │   ├── TestExecution.js
│   │   ├── Bug.js
│   │   ├── Comment.js
│   │   ├── Notification.js
│   │   └── ActivityLog.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── userRoutes.js
│   │   ├── projectRoutes.js
│   │   ├── testCaseRoutes.js
│   │   ├── executionRoutes.js
│   │   ├── bugRoutes.js
│   │   ├── commentRoutes.js
│   │   ├── notificationRoutes.js
│   │   ├── activityRoutes.js
│   │   └── reportRoutes.js
│   ├── utils/
│   │   ├── generateToken.js
│   │   ├── sendEmail.js
│   │   └── logActivity.js
│   ├── .env
│   ├── package.json
│   └── server.js
│
├── .gitignore
└── README.md
```

---

## 🚀 Getting Started

Follow these steps to run the project locally.

### ✅ Prerequisites

Make sure you have the following installed:

- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- [MongoDB](https://www.mongodb.com/) (local installation **or** a [MongoDB Atlas](https://www.mongodb.com/atlas) cluster)
- [Git](https://git-scm.com/)
- A [Cloudinary](https://cloudinary.com/) account (for image uploads)
- An email account with SMTP / App Password (e.g., Gmail) for Nodemailer

### 1️⃣ Clone the Repository

```bash
git clone https://github.com/007Jisan/bug-tracking-system.git
cd bug-tracking-system
```

### 2️⃣ Environment Variables

Create a `.env` file inside the **`server/`** directory:

```env
# Server
PORT=5000
NODE_ENV=development

# Database
MONGO_URI=mongodb://localhost:27017/bug-tracking-system
# For Atlas: mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/bug-tracking-system

# Authentication
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRES_IN=7d

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Email (Nodemailer)
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_email_app_password

# Frontend URL (for CORS & email links)
CLIENT_URL=http://localhost:5173
```

Create a `.env` file inside the **`client/`** directory:

```env
VITE_API_URL=http://localhost:5000/api
```

> ⚠️ **Never commit your `.env` files.** Make sure `.env` is listed in `.gitignore`.
> 💡 For Gmail, generate an **App Password** from your Google Account security settings instead of using your real password.

### 3️⃣ Backend Setup

```bash
cd server
npm install
npm run dev
```

The API server will start at **http://localhost:5000**

### 4️⃣ Frontend Setup

Open a **new terminal**:

```bash
cd client
npm install
npm run dev
```

The app will be available at **http://localhost:5173**

### 5️⃣ (Optional) Seed an Admin User

Register the first user via the signup page, then update their role to `admin` directly in MongoDB:

```js
db.users.updateOne({ email: "admin@example.com" }, { $set: { role: "admin" } })
```

---

## 🔌 API Endpoints Summary

**Base URL:** `http://localhost:5000/api`

> 🔒 = requires JWT (`Authorization: Bearer <token>`)

### 🔐 Authentication

| Method | Endpoint            | Description              | Access |
|--------|---------------------|--------------------------|--------|
| POST   | `/auth/register`    | Register a new user      | Public |
| POST   | `/auth/login`       | Login & receive JWT      | Public |
| GET    | `/auth/me`          | Get current user profile | 🔒 All |

### 👤 Users

| Method | Endpoint         | Description            | Access |
|--------|------------------|------------------------|--------|
| GET    | `/users`         | List all users         | 🔒 Admin, PM |
| PUT    | `/users/:id/role`| Update user role       | 🔒 Admin |
| DELETE | `/users/:id`     | Delete a user          | 🔒 Admin |

### 📁 Projects

| Method | Endpoint                    | Description                | Access |
|--------|-----------------------------|----------------------------|--------|
| POST   | `/projects`                 | Create a project           | 🔒 Admin, PM |
| GET    | `/projects`                 | List projects              | 🔒 All |
| GET    | `/projects/:id`             | Get project details        | 🔒 All |
| PUT    | `/projects/:id`             | Update a project           | 🔒 Admin, PM |
| DELETE | `/projects/:id`             | Delete a project           | 🔒 Admin, PM |
| PUT    | `/projects/:id/members`     | Assign testers/developers  | 🔒 Admin, PM |

### 🧪 Test Cases

| Method | Endpoint                          | Description             | Access |
|--------|-----------------------------------|-------------------------|--------|
| POST   | `/projects/:projectId/testcases`  | Create a test case      | 🔒 Admin, PM, Tester |
| GET    | `/projects/:projectId/testcases`  | List project test cases | 🔒 All |
| GET    | `/testcases/:id`                  | Get test case details   | 🔒 All |
| PUT    | `/testcases/:id`                  | Update a test case      | 🔒 Admin, PM, Tester |
| DELETE | `/testcases/:id`                  | Delete a test case      | 🔒 Admin, PM, Tester |

### ▶️ Test Execution

| Method | Endpoint                               | Description                          | Access |
|--------|----------------------------------------|--------------------------------------|--------|
| POST   | `/testcases/:id/execute`               | Execute (Pass/Fail/Blocked)          | 🔒 Admin, PM, Tester |
| GET    | `/projects/:projectId/executions`      | Execution history                    | 🔒 All |
| GET    | `/projects/:projectId/progress`        | Execution progress (%)               | 🔒 All |
| POST   | `/executions/:id/create-bug`           | Auto-generate bug from failed test   | 🔒 Admin, PM, Tester |

### 🐞 Bugs

| Method | Endpoint                         | Description                      | Access |
|--------|----------------------------------|----------------------------------|--------|
| POST   | `/projects/:projectId/bugs`      | Report a bug (with attachments)  | 🔒 All |
| GET    | `/projects/:projectId/bugs`      | List bugs (filter/search)        | 🔒 All |
| GET    | `/bugs/:id`                      | Get bug details                  | 🔒 All |
| PUT    | `/bugs/:id`                      | Update bug details               | 🔒 All (role-based) |
| PATCH  | `/bugs/:id/status`               | Update status (Kanban drag-drop) | 🔒 All (role-based) |
| PATCH  | `/bugs/:id/assign`               | Assign bug to a developer        | 🔒 Admin, PM |
| DELETE | `/bugs/:id`                      | Delete a bug                     | 🔒 Admin, PM |

### 💬 Comments

| Method | Endpoint                  | Description               | Access |
|--------|---------------------------|---------------------------|--------|
| POST   | `/bugs/:bugId/comments`   | Add a comment (@mentions) | 🔒 All |
| GET    | `/bugs/:bugId/comments`   | List comments             | 🔒 All |
| PUT    | `/comments/:id`           | Edit own comment          | 🔒 Owner |
| DELETE | `/comments/:id`           | Delete own comment        | 🔒 Owner |

### 🔔 Notifications

| Method | Endpoint                       | Description              | Access |
|--------|--------------------------------|--------------------------|--------|
| GET    | `/notifications`               | Get my notifications     | 🔒 All |
| PATCH  | `/notifications/:id/read`      | Mark one as read         | 🔒 All |
| PATCH  | `/notifications/read-all`      | Mark all as read         | 🔒 All |
| DELETE | `/notifications/:id`           | Delete a notification    | 🔒 All |

### 🕵️ Activity Log

| Method | Endpoint                | Description                  | Access |
|--------|-------------------------|------------------------------|--------|
| GET    | `/bugs/:bugId/activity` | Bug-level history            | 🔒 All |
| GET    | `/activity`             | System-wide audit trail      | 🔒 Admin |

### 📊 Reports

| Method | Endpoint                           | Description                  | Access |
|--------|------------------------------------|------------------------------|--------|
| GET    | `/reports/bugs/summary`            | Bug summary data             | 🔒 Admin, PM, Tester |
| GET    | `/reports/bugs/export?format=csv`  | Export CSV / Excel           | 🔒 Admin, PM, Tester |

> 📄 PDF export is generated on the client side using **jsPDF** and **jspdf-autotable**.
> 📝 *Endpoint paths above are a summary — update them to match your actual route definitions.*

---

## 🔮 Future Enhancements

- [ ] 🔌 Real-time updates with **Socket.io** (live Kanban sync, live notifications)
- [ ] 🧩 Test Plans / Test Suites with versioning
- [ ] 🔗 **CI/CD integration** (GitHub Actions, Jenkins) for automated test result import
- [ ] 🤖 Integration with automation tools (Playwright, Selenium, Postman/Newman)
- [ ] 📈 Advanced analytics dashboard (charts, trends, defect density)
- [ ] 🔗 GitHub / GitLab issue linking
- [ ] 🌙 Dark mode support
- [ ] 📱 Fully responsive PWA / mobile app
- [ ] 🔑 OAuth login (Google, GitHub) & 2FA
- [ ] 🌐 Multi-language (i18n) support
- [ ] 🐳 Docker & Docker Compose setup for one-command deployment
- [ ] 🧪 Unit & integration test coverage (Jest, React Testing Library)

---

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!

1. Fork the project
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📜 License

This project is licensed under the **MIT License**. See the [LICENSE](./LICENSE) file for details.

---

## 👨‍💻 Author

**Jisan**

- GitHub: [@007Jisan](https://github.com/007Jisan)
- Project Repository: [bug-tracking-system](https://github.com/007Jisan/bug-tracking-system)

---

<div align="center">

⭐ **If you found this project helpful, please give it a star!** ⭐

Made with ❤️ using the MERN Stack

</div>
