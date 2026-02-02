# QuickBlog API Quick Reference

## Base URL
```
http://localhost:5000/api
```

## Quick Start Commands

### 1. Start MongoDB
```bash
# Local MongoDB
mongod

# Or if using brew (macOS)
brew services start mongodb-community
```

### 2. Start Backend Server
```bash
cd server
npm install  # First time only
npm run dev
```

### 3. Start Frontend
```bash
cd client
npm install  # First time only
npm run dev
```

---

## Authentication

### Register Admin Account
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Admin Name",
    "email": "admin@test.com",
    "password": "password123",
    "confirmPassword": "password123"
  }'
```

**Response**:
```json
{
  "message": "User registered successfully",
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "name": "Admin Name",
    "email": "admin@test.com",
    "role": "admin"
  }
}
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@test.com",
    "password": "password123"
  }'
```

### Get Profile
```bash
curl http://localhost:5000/api/auth/profile \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## Blogs Management

### Get All Blogs
```bash
# All blogs
curl http://localhost:5000/api/blogs

# Filter by category
curl "http://localhost:5000/api/blogs?category=Technology"

# Filter by status
curl "http://localhost:5000/api/blogs?status=published"
curl "http://localhost:5000/api/blogs?status=draft"
```

### Get Single Blog
```bash
curl http://localhost:5000/api/blogs/BLOG_ID
```

### Create Blog (Admin Only)
```bash
curl -X POST http://localhost:5000/api/blogs \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "title=My Blog Title" \
  -F "subTitle=Subtitle" \
  -F "description=<h1>Content</h1>" \
  -F "category=Technology" \
  -F "isPublished=true" \
  -F "image=@path/to/image.jpg"
```

### Update Blog (Admin Only)
```bash
curl -X PUT http://localhost:5000/api/blogs/BLOG_ID \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Updated Title",
    "subTitle": "Updated Subtitle",
    "description": "<p>Updated content</p>",
    "category": "Startup",
    "isPublished": true
  }'
```

### Delete Blog (Admin Only)
```bash
curl -X DELETE http://localhost:5000/api/blogs/BLOG_ID \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Publish Blog (Admin Only)
```bash
curl -X PATCH http://localhost:5000/api/blogs/BLOG_ID/publish \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Unpublish Blog (Admin Only)
```bash
curl -X PATCH http://localhost:5000/api/blogs/BLOG_ID/unpublish \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## Comments Management

### Create Comment (Public)
```bash
curl -X POST http://localhost:5000/api/comments/BLOG_ID \
  -H "Content-Type: application/json" \
  -d '{
    "text": "Great blog post!",
    "author": "John Doe",
    "email": "john@example.com"
  }'
```

### Get Comments for Blog (Public)
```bash
# All comments (approved & unapproved)
curl http://localhost:5000/api/comments/blog/BLOG_ID

# Only approved
curl "http://localhost:5000/api/comments/blog/BLOG_ID?approved=true"

# Only unapproved
curl "http://localhost:5000/api/comments/blog/BLOG_ID?approved=false"
```

### Get All Comments (Admin Only)
```bash
# All comments
curl http://localhost:5000/api/comments \
  -H "Authorization: Bearer YOUR_TOKEN"

# Only approved
curl "http://localhost:5000/api/comments?approved=true" \
  -H "Authorization: Bearer YOUR_TOKEN"

# Only unapproved
curl "http://localhost:5000/api/comments?approved=false" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Approve Comment (Admin Only)
```bash
curl -X PATCH http://localhost:5000/api/comments/COMMENT_ID/approve \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Unapprove Comment (Admin Only)
```bash
curl -X PATCH http://localhost:5000/api/comments/COMMENT_ID/unapprove \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Delete Comment (Admin Only)
```bash
curl -X DELETE http://localhost:5000/api/comments/COMMENT_ID \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## Dashboard (Admin Only)

### Get Dashboard Statistics
```bash
curl http://localhost:5000/api/dashboard/stats \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Response**:
```json
{
  "message": "Dashboard stats fetched successfully",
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

### Get Draft Blogs (Admin Only)
```bash
curl http://localhost:5000/api/dashboard/drafts \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Get Published Blogs (Admin Only)
```bash
curl http://localhost:5000/api/dashboard/published \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## Frontend Integration Examples

### JavaScript/React Fetch

#### Login
```javascript
const login = async (email, password) => {
  const response = await fetch('http://localhost:5000/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  const data = await response.json();
  localStorage.setItem('token', data.token);
  return data;
};
```

#### Create Blog
```javascript
const createBlog = async (formData) => {
  const token = localStorage.getItem('token');
  const response = await fetch('http://localhost:5000/api/blogs', {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${token}` },
    body: formData // FormData with file
  });
  return await response.json();
};
```

#### Get Dashboard Stats
```javascript
const getDashboardStats = async () => {
  const token = localStorage.getItem('token');
  const response = await fetch('http://localhost:5000/api/dashboard/stats', {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  return await response.json();
};
```

#### Add Comment
```javascript
const addComment = async (blogId, comment) => {
  const response = await fetch(`http://localhost:5000/api/comments/${blogId}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(comment)
  });
  return await response.json();
};
```

---

## Status Codes

| Code | Meaning |
|------|---------|
| 200 | OK - Request successful |
| 201 | Created - Resource created successfully |
| 400 | Bad Request - Invalid data |
| 401 | Unauthorized - Missing or invalid token |
| 403 | Forbidden - Admin access required |
| 404 | Not Found - Resource not found |
| 500 | Server Error - Internal server error |

---

## Error Response Format

All errors follow this format:

```json
{
  "message": "Error description",
  "error": "Detailed error message (development only)"
}
```

---

## Token Management

### Storing Token (Frontend)
```javascript
// After successful login
const { token } = await response.json();
localStorage.setItem('token', token);
```

### Using Token in Requests
```javascript
const headers = {
  'Authorization': `Bearer ${token}`,
  'Content-Type': 'application/json'
};
```

### Removing Token (Logout)
```javascript
localStorage.removeItem('token');
```

---

## Environment Variables

Create `.env` file in server folder:

```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/quickblog
JWT_SECRET=your_secret_key
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

---

## MongoDB Atlas Setup

1. Go to https://www.mongodb.com/cloud/atlas
2. Create account and cluster
3. Get connection string
4. Replace `MONGODB_URI` in `.env`:
   ```
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/quickblog?retryWrites=true&w=majority
   ```

---

## Testing with Postman

1. **Create Environment**:
   - Variable: `token` = (leave blank initially)
   - Variable: `baseUrl` = `http://localhost:5000/api`
   - Variable: `blogId` = (fill after creating blog)

2. **Login Request**:
   - POST: `{{baseUrl}}/auth/login`
   - Set `token` from response in Tests:
     ```javascript
     pm.environment.set("token", pm.response.json().token);
     ```

3. **Protected Requests**:
   - Add header: `Authorization: Bearer {{token}}`

---

## Common Issues

### 401 Unauthorized
- Token missing or expired
- Check token format: `Bearer <token>`
- Re-login to get new token

### 403 Forbidden
- User is not admin
- Only admins can create/edit/delete blogs

### 404 Not Found
- Resource ID doesn't exist
- Check BLOG_ID or COMMENT_ID

### CORS Error
- Frontend URL doesn't match CLIENT_URL in .env
- Update CLIENT_URL if needed

### File Upload Error
- File too large (max 5MB)
- Wrong file type (only JPEG, PNG, GIF)
- /uploads folder doesn't exist

---

## Testing Checklist

- [ ] MongoDB connected
- [ ] Backend running on port 5000
- [ ] Frontend running on port 5173
- [ ] Admin registration works
- [ ] Admin login works
- [ ] Create blog works
- [ ] Update blog works
- [ ] Delete blog works
- [ ] Publish/unpublish works
- [ ] Comments can be added
- [ ] Comments can be approved/unapproved
- [ ] Dashboard stats load
- [ ] File uploads work

---

**Last Updated**: January 2025
**API Version**: 1.0.0
