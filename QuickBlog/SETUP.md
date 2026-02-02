# QuickBlog Full Stack Setup Guide

This guide will help you set up and run both the frontend and backend of the QuickBlog application.

## System Requirements

- Node.js v14+
- MongoDB v4.4+ (Local or Cloud - MongoDB Atlas)
- npm or yarn

---

## Backend Setup (Server)

### Step 1: Navigate to Server Directory
```bash
cd server
```

### Step 2: Install Dependencies
```bash
npm install
```

### Step 3: Environment Configuration
The `.env` file is already created with default values. You can modify it if needed:

```bash
PORT=5000
MONGODB_URI=mongodb://localhost:27017/quickblog
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

**Note**: If using MongoDB Atlas (Cloud), replace `MONGODB_URI` with:
```
mongodb+srv://username:password@cluster.mongodb.net/quickblog?retryWrites=true&w=majority
```

### Step 4: Start MongoDB
**Option A - Local MongoDB**:
```bash
# Windows
mongod

# macOS
brew services start mongodb-community

# Linux
sudo systemctl start mongod
```

**Option B - Use MongoDB Atlas** (Cloud):
- Create account at https://www.mongodb.com/cloud/atlas
- Create a cluster and get connection string
- Update `MONGODB_URI` in `.env`

### Step 5: Start the Server
```bash
# Development mode (with auto-reload)
npm run dev

# Or production mode
npm start
```

**Expected Output**:
```
Server is running on http://localhost:5000
Environment: development
MongoDB connected successfully
```

---

## Frontend Setup (Client)

### Step 1: Navigate to Client Directory
```bash
cd client
```

### Step 2: Install Dependencies
```bash
npm install
```

### Step 3: Start the Development Server
```bash
npm run dev
```

**Expected Output**:
```
  VITE v7.x.x  ready in XXX ms

  ➜  Local:   http://localhost:5173/
  ➜  Press h to show help
```

---

## Verify Everything Works

1. **Backend Health Check**:
   Open http://localhost:5000/api/health in your browser
   Should see: `{"message": "Server is running"}`

2. **Frontend**:
   Open http://localhost:5173 in your browser
   Should see the QuickBlog homepage

3. **Admin Panel**:
   Go to http://localhost:5173/admin
   Currently redirects to login (needs auth implementation in frontend)

---

## Quick API Testing

### Using curl or Postman:

**1. Register Admin**:
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Admin User",
    "email": "admin@example.com",
    "password": "password123",
    "confirmPassword": "password123"
  }'
```

**2. Login**:
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "password123"
  }'
```

**3. Get Dashboard Stats** (Use token from login):
```bash
curl http://localhost:5000/api/dashboard/stats \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

---

## Running Both in Parallel

### Option 1: Two Terminal Windows
**Terminal 1 - Backend**:
```bash
cd server
npm run dev
```

**Terminal 2 - Frontend**:
```bash
cd client
npm run dev
```

### Option 2: Using VS Code
- Open VS Code Integrated Terminal
- Split terminal (Ctrl+Shift+5 or Cmd+Shift+5)
- Run server in one, client in the other

---

## Project Structure

```
QuickBlog/
├── client/              # Frontend (React + Vite)
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── vite.config.js
│
└── server/              # Backend (Node.js + Express)
    ├── config/
    ├── controllers/
    ├── models/
    ├── routes/
    ├── middleware/
    ├── uploads/
    ├── package.json
    ├── server.js
    ├── .env
    └── README.md
```

---

## Available Endpoints

### Auth Endpoints
- `POST /api/auth/register` - Register admin
- `POST /api/auth/login` - Admin login
- `GET /api/auth/profile` - Get profile (requires token)

### Blog Endpoints
- `GET /api/blogs` - Get all blogs
- `GET /api/blogs/:id` - Get single blog
- `POST /api/blogs` - Create blog (admin only)
- `PUT /api/blogs/:id` - Update blog (admin only)
- `DELETE /api/blogs/:id` - Delete blog (admin only)
- `PATCH /api/blogs/:id/publish` - Publish blog (admin only)
- `PATCH /api/blogs/:id/unpublish` - Unpublish blog (admin only)

### Comment Endpoints
- `POST /api/comments/:blogId` - Add comment
- `GET /api/comments/blog/:blogId` - Get comments for blog
- `GET /api/comments` - Get all comments (admin only)
- `PATCH /api/comments/:id/approve` - Approve comment (admin only)
- `PATCH /api/comments/:id/unapprove` - Unapprove comment (admin only)
- `DELETE /api/comments/:id` - Delete comment (admin only)

### Dashboard Endpoints
- `GET /api/dashboard/stats` - Dashboard statistics (admin only)
- `GET /api/dashboard/drafts` - Get draft blogs (admin only)
- `GET /api/dashboard/published` - Get published blogs (admin only)

---

## Troubleshooting

### MongoDB Connection Failed
- **Issue**: `MongooseError: Cannot connect to MongoDB`
- **Solution**: 
  - Ensure MongoDB is running
  - Check MONGODB_URI is correct in .env
  - Verify no firewall blocking port 27017

### Port Already in Use
- **Issue**: `EADDRINUSE: address already in use :::5000`
- **Solution**: 
  - Change PORT in .env, or
  - Kill process: `lsof -i :5000` and `kill -9 <PID>`

### CORS Error
- **Issue**: Cross-Origin Request Blocked
- **Solution**: Ensure CLIENT_URL in .env matches your frontend URL

### File Upload Not Working
- **Issue**: Files not uploading to /uploads
- **Solution**: 
  - Check `/uploads` folder exists
  - Verify permissions on uploads folder
  - Check file size (max 5MB)
  - Only JPEG, PNG, GIF allowed

### Token Not Working
- **Issue**: 401 Unauthorized
- **Solution**:
  - Ensure token is in format: `Bearer <token>`
  - Token might be expired (7 days)
  - Check JWT_SECRET in .env

---

## Next Steps

1. **Update Frontend API Calls**:
   - Update Login.jsx to call `/api/auth/login`
   - Update AddBlog.jsx to call `/api/blogs` (POST)
   - Update Dashboard.jsx to call `/api/dashboard/stats`
   - Update ListBlog.jsx to call `/api/blogs` (GET)
   - Update Comments.jsx to call `/api/comments` (GET)

2. **Store Auth Token**:
   - Save token from login response in localStorage/context
   - Include token in all admin API requests

3. **Deploy**:
   - Backend: Deploy to Heroku, Railway, Render, etc.
   - Frontend: Deploy to Vercel, Netlify, etc.

---

## Database Backup & Export

### Export Database
```bash
mongoexport --db quickblog --collection blogs --out blogs.json
mongoexport --db quickblog --collection comments --out comments.json
mongoexport --db quickblog --collection users --out users.json
```

### Import Database
```bash
mongoimport --db quickblog --collection blogs --file blogs.json
mongoimport --db quickblog --collection comments --file comments.json
mongoimport --db quickblog --collection users --file users.json
```

---

## Support

For more information:
- Backend: See `server/README.md`
- Frontend: See `client/README.md`
- MongoDB: https://docs.mongodb.com
- Express.js: https://expressjs.com
- React: https://react.dev

Happy blogging! 🚀
