# School Website Spec (Structure + Data/APIs)

## Project Structure
```
school-website/
│
├── backend/
│   ├── config/
│   │   └── database.js          # MongoDB connection
│   │
│   ├── models/                  # Database schemas
│   │   ├── Admin.js
│   │   ├── Notice.js
│   │   ├── Result.js
│   │   ├── Faculty.js
│   │   ├── Event.js
│   │   └── Gallery.js
│   │
│   ├── routes/                  # API endpoints
│   │   ├── auth.js
│   │   ├── notices.js
│   │   ├── results.js
│   │   ├── faculty.js
│   │   ├── events.js
│   │   └── gallery.js
│   │
│   ├── middleware/
│   │   └── authMiddleware.js    # Check if admin is logged in
│   │
│   ├── uploads/                 # Uploaded files (PDFs, images)
│   │   ├── notices/
│   │   ├── results/
│   │   └── gallery/
│   │
│   └── server.js                # Main server file
│
├── frontend/
│   ├── public/                  # Public website
│   │   ├── index.html
│   │   ├── about.html
│   │   ├── academics.html
│   │   ├── faculty.html
│   │   ├── notices.html
│   │   ├── results.html
│   │   ├── contact.html
│   │   ├── css/
│   │   │   └── style.css
│   │   └── js/
│   │       └── main.js          # Fetch data from API
│   │
│   └── admin/                   # Admin panel (protected)
│       ├── login.html
│       ├── dashboard.html
│       ├── add-notice.html
│       ├── manage-notices.html
│       ├── add-result.html
│       ├── manage-results.html
│       ├── add-faculty.html
│       ├── manage-faculty.html
│       ├── add-event.html
│       ├── manage-events.html
│       ├── css/
│       │   └── admin.css
│       └── js/
│           └── admin.js         # Admin panel logic
│
├── .env                         # Environment variables
├── package.json
└── README.md
```

## Data Models
```
Admin {
    _id: ObjectId,
    username: "admin",
    email: "admin@srrlschool.edu.np",
    password: "hashed_password",  // bcrypt encrypted
    role: "super-admin",          // super-admin, admin
    createdAt: Date,
    lastLogin: Date
}
notices {
    _id: ObjectId,
    title: "SEE Exam Routine Published",
    content: "The exam will start from...",
    category: "exam",              // exam, holiday, general, admission
    date: "2081-10-15",
    pdfFile: "/uploads/notices/exam-routine.pdf",  // optional
    postedBy: "admin_id",
    isActive: true,                // can hide without deleting
    createdAt: Date,
    updatedAt: Date
}
results{
    _id: ObjectId,
    title: "SEE Results 2081",
    examType: "SEE",               // SEE, +2, Internal
    year: "2081",
    program: "General",            // General, Computer Eng, Management, etc.
    statistics: {
        totalStudents: 150,
        passed: 143,
        passPercentage: 95.3,
        distinctions: 45,
        firstDivision: 60
    },
    toppers: [
        {
            name: "Ram Sharma",
            gpa: 3.95,
            photo: "/uploads/results/ram.jpg"
        }
    ],
    pdfFile: "/uploads/results/see-2081.pdf",
    postedBy: "admin_id",
    createdAt: Date
}
faculty {
    _id: ObjectId,
    name: "Dr. Krishna Prasad",
    designation: "Principal",       // Principal, Teacher, Admin Staff
    department: "Administration",   // Computer, Management, Science, etc.
    qualification: "M.Ed, Ph.D.",
    subjects: ["Mathematics", "Physics"],
    experience: "15 years",
    email: "krishna@srrlschool.edu.np",
    phone: "9841234567",
    photo: "/uploads/faculty/krishna.jpg",
    joinDate: "2065-04-01",
    isActive: true,
    displayOrder: 1,                // For sorting
    createdAt: Date
}
events {
    _id: ObjectId,
    title: "Annual Sports Day",
    description: "Inter-house sports competition...",
    eventDate: "2081-11-20",
    eventType: "sports",           // sports, cultural, academic, other
    venue: "School Ground",
    images: [
        "/uploads/events/sports-1.jpg",
        "/uploads/events/sports-2.jpg"
    ],
    isUpcoming: true,
    postedBy: "admin_id",
    createdAt: Date
}
gallery {
    _id: ObjectId,
    title: "Annual Day 2081",
    category: "events",            // events, infrastructure, sports, cultural
    images: [
        {
            url: "/uploads/gallery/annual-1.jpg",
            caption: "Chief Guest lighting the lamp"
        }
    ],
    eventDate: "2081-12-01",
    createdAt: Date
}
```

## API Endpoints
### Authentication (no login required)
```
POST   /api/auth/login           # Admin login
POST   /api/auth/logout          # Admin logout
GET    /api/auth/verify          # Check if logged in
```

### Public Routes
```
GET    /api/notices              # Get all notices
GET    /api/notices/:id          # Get single notice
GET    /api/results              # Get all results
GET    /api/results/:id          # Get single result
GET    /api/faculty              # Get all faculty
GET    /api/faculty/:id          # Get single faculty
GET    /api/events               # Get all events
GET    /api/gallery              # Get gallery images
```

### Protected Routes (logged-in admin)
```
# Notices
POST   /api/notices              # Create notice
PUT    /api/notices/:id          # Update notice
DELETE /api/notices/:id          # Delete notice

# Results
POST   /api/results              # Post result
PUT    /api/results/:id          # Update result
DELETE /api/results/:id          # Delete result

# Faculty
POST   /api/faculty              # Add faculty
PUT    /api/faculty/:id          # Update faculty
DELETE /api/faculty/:id          # Delete faculty

# Events
POST   /api/events               # Create event
PUT    /api/events/:id           # Update event
DELETE /api/events/:id           # Delete event

# Gallery
POST   /api/gallery              # Upload images
DELETE /api/gallery/:id          # Delete image
```

## Admin Panel Features
### Dashboard
```
- Total Notices: 45
- Total Results: 12
- Total Faculty: 52
- Total Events: 23
- Recent Activity
- Quick Actions (Add Notice, Post Result, etc.)
```

### Manage Notices
- View all notices in table; search/filter by category/date.
- Edit/delete; toggle active/inactive.

### Add Notice Form
```
- Title (text)
- Content (textarea)
- Category (dropdown: Exam, Holiday, General, Admission)
- Date (date picker)
- Upload PDF (optional)
- Submit
```

### Manage Results
- View all results; filter by exam type/year/program; edit/delete.

### Add Result Form
```
- Title
- Exam Type (SEE, +2, Internal)
- Year
- Program
- Statistics (pass %, toppers)
- Upload PDF
- Add topper details with photo
```

### Manage Faculty
- View all faculty in cards/table; sort by department; edit/delete; change display order.

### Add Faculty Form
```
- Name
- Designation
- Department
- Qualification
- Subjects (multi-select)
- Experience
- Email, Phone
- Upload Photo
- Join Date
```

### Manage Events
- View upcoming and past events; edit/delete.

### Gallery Management
- Upload multiple images; add captions; organize by category; delete images.

## Security Features
- JWT auth flow; token stored client-side and verified on each protected action.
- Passwords hashed with bcrypt; min 8 chars; change-password option.
- Protections: rate limiting (login), CORS (restrict to your domain), Helmet (security headers), input validation/sanitization, file type/size validation for uploads.
- Roles (future): Super Admin, Admin, Moderator.

## Workflow Examples
### Admin Posts a Notice
```
1. Admin logs in → Gets JWT token
2. Goes to "Add Notice" page
3. Fills form (title/content/category/date/pdf optional)
4. Submit → POST /api/notices with token
5. Server verifies token, validates data, saves to MongoDB
6. Responds success; notice appears on public site
```

### Public User Views Notices
```
1. User visits /notices.html
2. Frontend GET /api/notices
3. Server returns JSON
4. Frontend renders notices (no login needed)
```

