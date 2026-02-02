# QuickBlog Complete Project Structure

## Full Directory Tree

```
QuickBlog/
│
├── SETUP.md                          # Complete setup guide
│
├── client/                           # Frontend (React + Vite)
│   ├── .gitignore
│   ├── eslint.config.js
│   ├── index.html
│   ├── package.json
│   ├── README.md
│   ├── vite.config.js
│   ├── public/                       # Public assets
│   │   └── [static files]
│   │
│   └── src/
│       ├── App.jsx                   # Main App component with routing
│       ├── index.css                 # Global styles
│       ├── main.jsx                  # Entry point
│       │
│       ├── assets/                   # Images and utilities
│       │   ├── assets.js             # Asset imports
│       │   ├── rich-text-css.txt
│       │   └── [image files]
│       │
│       ├── components/               # React components
│       │   ├── BlogCard.jsx          # Blog display card
│       │   ├── BlogList.jsx          # Blog list container
│       │   ├── Footer.jsx            # Footer component
│       │   ├── Header.jsx            # Header component
│       │   ├── Loader.jsx            # Loading spinner
│       │   ├── Navbar.jsx            # Navigation bar
│       │   ├── Newsletter.jsx        # Newsletter signup
│       │   │
│       │   └── admin/                # Admin components
│       │       ├── BlogTableItem.jsx # Blog table row
│       │       ├── CommentTableItem.jsx  # Comment table row
│       │       ├── Login.jsx         # Admin login form
│       │       └── Sidebar.jsx       # Admin sidebar navigation
│       │
│       └── pages/                    # Page components
│           ├── Blog.jsx              # Single blog page
│           ├── Home.jsx              # Home page
│           │
│           └── admin/                # Admin pages
│               ├── AddBlog.jsx       # Create/edit blog form
│               ├── Comments.jsx      # Comments management
│               ├── Dashboard.jsx     # Admin dashboard
│               ├── Layout.jsx        # Admin layout wrapper
│               └── ListBlog.jsx      # Blogs list page
│
│
└── server/                           # Backend (Node.js + Express + MongoDB)
    ├── .env                          # Environment variables
    ├── .env.example                  # Example env file
    ├── .gitignore
    ├── package.json                  # Dependencies
    ├── server.js                     # Main server entry point
    ├── README.md                     # Backend documentation
    │
    ├── config/                       # Configuration files
    │   ├── db.js                     # MongoDB connection setup
    │   └── config.js                 # App configuration
    │
    ├── models/                       # Mongoose schemas
    │   ├── User.js                   # Admin user schema
    │   ├── Blog.js                   # Blog post schema
    │   └── Comment.js                # Comment schema
    │
    ├── controllers/                  # Business logic
    │   ├── authController.js         # Auth logic (register, login, profile)
    │   ├── blogController.js         # Blog operations
    │   ├── commentController.js      # Comment operations
    │   └── dashboardController.js    # Dashboard statistics
    │
    ├── routes/                       # API endpoints
    │   ├── authRoutes.js             # Auth routes
    │   ├── blogRoutes.js             # Blog routes
    │   ├── commentRoutes.js          # Comment routes
    │   └── dashboardRoutes.js        # Dashboard routes
    │
    ├── middleware/                   # Custom middleware
    │   ├── auth.js                   # JWT auth & admin check
    │   └── upload.js                 # File upload handling
    │
    └── uploads/                      # Uploaded images directory
        └── [user uploaded files]
```

## Key Files Overview

### Frontend Key Files

| File | Purpose |
|------|---------|
| `client/src/App.jsx` | Main routing configuration |
| `client/src/pages/admin/Dashboard.jsx` | Admin dashboard with stats |
| `client/src/pages/admin/AddBlog.jsx` | Blog creation form |
| `client/src/pages/admin/ListBlog.jsx` | Blog management list |
| `client/src/pages/admin/Comments.jsx` | Comment management |
| `client/src/components/admin/Login.jsx` | Admin login |

### Backend Key Files

| File | Purpose |
|------|---------|
| `server/server.js` | Express server setup & route mounting |
| `server/config/db.js` | MongoDB connection |
| `server/models/User.js` | Admin user schema |
| `server/models/Blog.js` | Blog post schema |
| `server/models/Comment.js` | Comment schema |
| `server/controllers/authController.js` | Login/register logic |
| `server/controllers/blogController.js` | CRUD operations for blogs |
| `server/controllers/commentController.js` | Comment management logic |
| `server/controllers/dashboardController.js` | Dashboard statistics |
| `server/middleware/auth.js` | JWT verification & authorization |
| `server/middleware/upload.js` | Image file upload handler |

## Database Schema

### Users Collection
```javascript
{
  _id: ObjectId,
  name: String,
  email: String (unique),
  password: String (hashed),
  role: String ('admin' or 'user'),
  createdAt: Date,
  updatedAt: Date
}
```

### Blogs Collection
```javascript
{
  _id: ObjectId,
  title: String,
  subTitle: String,
  description: String (HTML),
  image: String (file path),
  category: String,
  isPublished: Boolean,
  author: ObjectId (references User),
  views: Number,
  createdAt: Date,
  updatedAt: Date
}
```

### Comments Collection
```javascript
{
  _id: ObjectId,
  text: String,
  author: String,
  email: String,
  blog: ObjectId (references Blog),
  isApproved: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

## API Routes Summary

### Authentication Routes
```
POST   /api/auth/register          Register admin account
POST   /api/auth/login             Login admin
GET    /api/auth/profile           Get admin profile
```

### Blog Routes
```
GET    /api/blogs                  Get all blogs (public)
GET    /api/blogs/:id              Get single blog (public)
POST   /api/blogs                  Create blog (admin only)
PUT    /api/blogs/:id              Update blog (admin only)
DELETE /api/blogs/:id              Delete blog (admin only)
PATCH  /api/blogs/:id/publish      Publish blog (admin only)
PATCH  /api/blogs/:id/unpublish    Unpublish blog (admin only)
```

### Comment Routes
```
POST   /api/comments/:blogId       Create comment (public)
GET    /api/comments/blog/:blogId  Get blog comments (public)
GET    /api/comments               Get all comments (admin)
PATCH  /api/comments/:id/approve   Approve comment (admin)
PATCH  /api/comments/:id/unapprove Unapprove comment (admin)
DELETE /api/comments/:id           Delete comment (admin)
```

### Dashboard Routes
```
GET    /api/dashboard/stats        Get statistics (admin)
GET    /api/dashboard/drafts       Get drafts (admin)
GET    /api/dashboard/published    Get published blogs (admin)
```

## Technology Stack

### Frontend
- **React** 19.2.0 - UI library
- **Vite** 7.2.4 - Build tool
- **React Router** 7.10.1 - Routing
- **Quill** 2.0.3 - Rich text editor
- **Tailwind CSS** 4.1.18 - Styling
- **Moment.js** 2.30.1 - Date handling

### Backend
- **Node.js** - Runtime
- **Express.js** 4.18.2 - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** 7.5.0 - ODM
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **Multer** - File upload
- **CORS** - Cross-origin requests
- **Nodemon** - Development auto-reload

## Getting Started

1. **Read**: Start with `SETUP.md` in the root directory
2. **Backend**: Install dependencies in `server/` folder
3. **Frontend**: Install dependencies in `client/` folder
4. **Database**: Set up MongoDB (local or Atlas)
5. **Environment**: Create `.env` file with your config
6. **Run**: Start both backend and frontend

## File Naming Conventions

- **Controllers**: `*Controller.js` (e.g., `authController.js`)
- **Routes**: `*Routes.js` (e.g., `blogRoutes.js`)
- **Models**: PascalCase (e.g., `User.js`, `Blog.js`)
- **Components**: PascalCase (e.g., `LoginForm.jsx`)
- **Pages**: PascalCase (e.g., `Dashboard.jsx`)
- **Utilities**: camelCase (e.g., `helpers.js`)

## Ports & URLs

| Service | URL | Purpose |
|---------|-----|---------|
| Frontend | http://localhost:5173 | React development server |
| Backend | http://localhost:5000 | Express API server |
| MongoDB | localhost:27017 | Database (local) |
| MongoDB Atlas | Cloud | Alternative cloud database |

---

**Created**: January 2025
**Status**: Complete Backend Implementation ✓
