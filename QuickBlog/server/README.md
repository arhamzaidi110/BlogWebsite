# QuickBlog Backend Server

A complete Node.js, Express.js, and MongoDB-powered backend for the QuickBlog blogging platform. This server handles authentication, blog management, comments, and admin dashboard functionality.

## Features

- **Admin Authentication**: Secure login/registration with JWT tokens
- **Blog Management**: Create, read, update, delete, publish/unpublish blogs
- **Image Upload**: Handle blog thumbnail uploads with multer
- **Comments Management**: Create, approve, unapprove, and delete comments
- **Dashboard**: Get statistics about blogs, drafts, and comments
- **Categories**: Support for Technology, Startup, Lifestyle, and Finance categories
- **Database**: MongoDB with Mongoose ODM for data persistence

## Project Structure

```
server/
├── config/              # Configuration files
│   ├── db.js           # MongoDB connection
│   └── config.js       # App configuration
├── controllers/        # Business logic
│   ├── authController.js       # Authentication logic
│   ├── blogController.js       # Blog management logic
│   ├── commentController.js    # Comment management logic
│   └── dashboardController.js  # Dashboard statistics
├── models/             # Mongoose schemas
│   ├── User.js        # User/Admin model
│   ├── Blog.js        # Blog post model
│   └── Comment.js     # Comment model
├── routes/             # API endpoints
│   ├── authRoutes.js         # Auth endpoints
│   ├── blogRoutes.js         # Blog endpoints
│   ├── commentRoutes.js      # Comment endpoints
│   └── dashboardRoutes.js    # Dashboard endpoints
├── middleware/         # Custom middleware
│   ├── auth.js        # JWT authentication & authorization
│   └── upload.js      # Image upload handling
├── uploads/           # Uploaded images directory
├── server.js          # Main server file
├── package.json       # Dependencies
├── .env              # Environment variables
└── README.md         # This file
```

## Installation

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn

### Steps

1. **Clone/Navigate to the project**
   ```bash
   cd server
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Create .env file** (if not exists)
   ```bash
   copy .env.example .env
   ```

4. **Configure environment variables** in `.env`
   ```
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/quickblog
   JWT_SECRET=your_super_secret_jwt_key
   NODE_ENV=development
   CLIENT_URL=http://localhost:5173
   ```

5. **Ensure MongoDB is running**
   - Local: `mongod` command
   - Or use MongoDB Atlas cloud: Update `MONGODB_URI` with your connection string

6. **Start the server**
   ```bash
   npm run dev    # Development with nodemon
   # or
   npm start      # Production
   ```

The server will start on `http://localhost:5000`

## API Documentation

### Base URL
```
http://localhost:5000/api
```

### Authentication Endpoints

#### Register
- **URL**: `POST /auth/register`
- **Body**:
  ```json
  {
    "name": "Admin Name",
    "email": "admin@example.com",
    "password": "password123",
    "confirmPassword": "password123"
  }
  ```
- **Response**: User object with JWT token

#### Login
- **URL**: `POST /auth/login`
- **Body**:
  ```json
  {
    "email": "admin@example.com",
    "password": "password123"
  }
  ```
- **Response**: User object with JWT token

#### Get Profile
- **URL**: `GET /auth/profile`
- **Headers**: `Authorization: Bearer <token>`
- **Response**: User profile object

---

### Blog Endpoints

#### Get All Blogs
- **URL**: `GET /blogs`
- **Query Parameters**:
  - `category`: Technology, Startup, Lifestyle, Finance
  - `status`: published, draft
- **Response**: Array of blog objects

#### Get Blog by ID
- **URL**: `GET /blogs/:id`
- **Response**: Blog object with incremented views

#### Create Blog (Admin Only)
- **URL**: `POST /blogs`
- **Headers**: `Authorization: Bearer <token>`
- **Body** (form-data):
  - `title`: string
  - `subTitle`: string
  - `description`: HTML string from Quill editor
  - `category`: string
  - `isPublished`: boolean
  - `image`: file (multipart)
- **Response**: Created blog object

#### Update Blog (Admin Only)
- **URL**: `PUT /blogs/:id`
- **Headers**: `Authorization: Bearer <token>`
- **Body**: Same as create (all fields optional)
- **Response**: Updated blog object

#### Delete Blog (Admin Only)
- **URL**: `DELETE /blogs/:id`
- **Headers**: `Authorization: Bearer <token>`
- **Response**: Success message

#### Publish Blog (Admin Only)
- **URL**: `PATCH /blogs/:id/publish`
- **Headers**: `Authorization: Bearer <token>`
- **Response**: Updated blog object

#### Unpublish Blog (Admin Only)
- **URL**: `PATCH /blogs/:id/unpublish`
- **Headers**: `Authorization: Bearer <token>`
- **Response**: Updated blog object

---

### Comment Endpoints

#### Create Comment (Public)
- **URL**: `POST /comments/:blogId`
- **Body**:
  ```json
  {
    "text": "Great blog post!",
    "author": "John Doe",
    "email": "john@example.com"
  }
  ```
- **Response**: Created comment object (not approved by default)

#### Get Comments by Blog (Public)
- **URL**: `GET /comments/blog/:blogId`
- **Query**: `approved=true/false`
- **Response**: Array of comment objects

#### Get All Comments (Admin Only)
- **URL**: `GET /comments`
- **Headers**: `Authorization: Bearer <token>`
- **Query**: `approved=true/false`
- **Response**: Array of all comments

#### Approve Comment (Admin Only)
- **URL**: `PATCH /comments/:id/approve`
- **Headers**: `Authorization: Bearer <token>`
- **Response**: Updated comment object

#### Unapprove Comment (Admin Only)
- **URL**: `PATCH /comments/:id/unapprove`
- **Headers**: `Authorization: Bearer <token>`
- **Response**: Updated comment object

#### Delete Comment (Admin Only)
- **URL**: `DELETE /comments/:id`
- **Headers**: `Authorization: Bearer <token>`
- **Response**: Success message

---

### Dashboard Endpoints

#### Get Dashboard Stats (Admin Only)
- **URL**: `GET /dashboard/stats`
- **Headers**: `Authorization: Bearer <token>`
- **Response**:
  ```json
  {
    "stats": {
      "blogs": 10,
      "publishedBlogs": 8,
      "draftBlogs": 2,
      "comments": 25,
      "approvedComments": 20,
      "unapprovedComments": 5
    },
    "recentBlogs": [...]
  }
  ```

#### Get Drafts (Admin Only)
- **URL**: `GET /dashboard/drafts`
- **Headers**: `Authorization: Bearer <token>`
- **Response**: Array of draft blogs

#### Get Published Blogs (Admin Only)
- **URL**: `GET /dashboard/published`
- **Headers**: `Authorization: Bearer <token>`
- **Response**: Array of published blogs

---

## Database Models

### User Schema
```javascript
{
  name: String (required),
  email: String (required, unique),
  password: String (required, hashed),
  role: String (admin/user, default: user),
  createdAt: Date,
  updatedAt: Date
}
```

### Blog Schema
```javascript
{
  title: String (required),
  subTitle: String (required),
  description: String (required, HTML content),
  image: String (required, file path),
  category: String (required),
  isPublished: Boolean (default: false),
  author: ObjectId (references User),
  views: Number (default: 0),
  createdAt: Date,
  updatedAt: Date
}
```

### Comment Schema
```javascript
{
  text: String (required),
  author: String (required),
  email: String (required),
  blog: ObjectId (references Blog, required),
  isApproved: Boolean (default: false),
  createdAt: Date,
  updatedAt: Date
}
```

## Middleware

### Authentication Middleware (`authMiddleware`)
- Verifies JWT token from Authorization header
- Adds user data to request object
- Required for protected routes

### Admin Middleware (`adminMiddleware`)
- Checks if user role is 'admin'
- Must be used after `authMiddleware`
- Denies access for non-admin users

### Upload Middleware
- Handles file uploads with multer
- Stores files in `/uploads` directory
- Accepts: JPEG, PNG, GIF
- Max file size: 5MB

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | 5000 |
| `MONGODB_URI` | MongoDB connection string | mongodb://localhost:27017/quickblog |
| `JWT_SECRET` | Secret key for JWT signing | your_super_secret_jwt_key |
| `NODE_ENV` | Environment (development/production) | development |
| `CLIENT_URL` | Frontend URL for CORS | http://localhost:5173 |

## Security Features

- **Password Hashing**: bcryptjs for secure password storage
- **JWT Tokens**: Stateless authentication with 7-day expiration
- **CORS**: Configured for specific origin only
- **Input Validation**: Email validation with validator library
- **Admin Authorization**: Role-based access control
- **File Upload Validation**: Type and size restrictions

## Error Handling

All endpoints return standardized error responses:
```json
{
  "message": "Error description",
  "error": "Detailed error (development only)"
}
```

HTTP Status Codes:
- `200`: Success
- `201`: Created
- `400`: Bad Request
- `401`: Unauthorized
- `403`: Forbidden
- `404`: Not Found
- `500`: Server Error

## Example Usage with Frontend

### 1. Admin Login
```javascript
const response = await fetch('http://localhost:5000/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'admin@example.com',
    password: 'password123'
  })
});
const data = await response.json();
const token = data.token; // Save this for future requests
```

### 2. Create Blog
```javascript
const formData = new FormData();
formData.append('title', 'My Blog Title');
formData.append('subTitle', 'Blog subtitle');
formData.append('description', '<p>Blog content</p>');
formData.append('category', 'Technology');
formData.append('isPublished', true);
formData.append('image', imageFile);

const response = await fetch('http://localhost:5000/api/blogs', {
  method: 'POST',
  headers: { 'Authorization': `Bearer ${token}` },
  body: formData
});
```

### 3. Get Dashboard Stats
```javascript
const response = await fetch('http://localhost:5000/api/dashboard/stats', {
  headers: { 'Authorization': `Bearer ${token}` }
});
const data = await response.json();
```

## Troubleshooting

### MongoDB Connection Error
- Ensure MongoDB is running locally or check connection string
- For MongoDB Atlas, use: `mongodb+srv://username:password@cluster.mongodb.net/quickblog`

### CORS Error
- Check `CLIENT_URL` in .env matches your frontend URL
- Ensure frontend requests include proper headers

### File Upload Issues
- Check `/uploads` directory exists
- Verify file size is under 5MB
- Only JPEG, PNG, GIF formats allowed

### JWT Token Errors
- Token might be expired (7 days)
- Ensure token is properly formatted: `Bearer <token>`
- Check `JWT_SECRET` is consistent

## Production Deployment

1. Set `NODE_ENV=production`
2. Use strong `JWT_SECRET` (minimum 32 characters)
3. Update `MONGODB_URI` to production database
4. Set appropriate `CLIENT_URL`
5. Use `npm start` (without nodemon)
6. Consider using PM2 for process management
7. Set up proper logging and monitoring

## License

ISC
