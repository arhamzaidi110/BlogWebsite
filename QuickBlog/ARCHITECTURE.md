# QuickBlog Architecture Diagram

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                          INTERNET                                │
└─────────────────────────────────────────────────────────────────┘
                              │
                    ┌─────────┴─────────┐
                    │                   │
          ┌─────────▼────────┐  ┌──────▼─────────┐
          │   Frontend       │  │    Backend     │
          │  (React + Vite)  │  │ (Node+Express) │
          │ :5173            │  │ :5000          │
          └────────┬────────┘  └────┬──────────┘
                   │                │
        ┌──────────┴────────┐   ┌──────┴──────────┐
        │ Components        │   │ Controllers     │
        │ - Login          │   │ - Auth          │
        │ - Dashboard      │   │ - Blog          │
        │ - AddBlog        │   │ - Comment       │
        │ - ListBlog       │   │ - Dashboard     │
        │ - Comments       │   └────────┬────────┘
        └──────────────────┘            │
                                ┌───────┴────────┐
                                │ Models         │
                                │ - User         │
                                │ - Blog         │
                                │ - Comment      │
                                └────────┬───────┘
                                         │
                                 ┌───────▼───────┐
                                 │  MongoDB      │
                                 │  Database     │
                                 │  (Collections)│
                                 └───────────────┘
```

---

## Request Flow Diagram

### Admin Login Flow
```
┌─────────────┐
│ Admin Login │
└──────┬──────┘
       │ POST /api/auth/login
       │ {email, password}
       ▼
┌────────────────────────┐
│ authController.login() │
└──────┬─────────────────┘
       │ Verify password with bcrypt
       ▼
┌──────────────────────┐
│ User.findOne()       │
│ in MongoDB           │
└──────┬───────────────┘
       │
       ├─ Password Valid? → Generate JWT Token → Return Token + User
       │
       └─ Password Invalid? → Return 401 Error
```

### Create Blog Flow
```
┌──────────────────┐
│ Admin: Create    │
│ Blog Form        │
└────────┬─────────┘
         │ POST /api/blogs
         │ {title, description, image, ...}
         │ Authorization: Bearer TOKEN
         ▼
┌──────────────────────────────┐
│ authMiddleware               │
│ Verify JWT Token             │
└────────┬─────────────────────┘
         │ Valid? Continue
         │ Invalid? Return 401
         ▼
┌──────────────────────────────┐
│ adminMiddleware              │
│ Check if role === 'admin'    │
└────────┬─────────────────────┘
         │ Admin? Continue
         │ Not Admin? Return 403
         ▼
┌──────────────────────────────┐
│ upload.single('image')       │
│ Handle file upload           │
└────────┬─────────────────────┘
         │ Valid file? Continue
         │ Invalid? Return 400
         ▼
┌──────────────────────────────┐
│ blogController.createBlog()  │
│ - Validate input             │
│ - Create blog object         │
└────────┬─────────────────────┘
         │
         ▼
┌──────────────────────────────┐
│ Blog.create()                │
│ Save to MongoDB              │
└────────┬─────────────────────┘
         │
         ▼
┌──────────────────────────────┐
│ Return created blog          │
│ 201 Created                  │
└──────────────────────────────┘
```

### Comment Approval Flow
```
┌─────────────────────────────┐
│ Public: Submit Comment      │
└────────┬────────────────────┘
         │ POST /api/comments/:blogId
         │ {text, author, email}
         ▼
┌─────────────────────────────┐
│ commentController.          │
│ createComment()             │
│ - Save with isApproved=false│
└────────┬────────────────────┘
         │
         ▼
┌─────────────────────────────┐
│ Admin: View Unapproved      │
│ GET /api/comments?approved=false
│ With JWT Token + Admin Role │
└────────┬────────────────────┘
         │
         ▼
┌─────────────────────────────┐
│ Admin: Approve Comment      │
│ PATCH /api/comments/:id/    │
│ approve                     │
│ Set isApproved=true         │
└────────┬────────────────────┘
         │
         ▼
┌─────────────────────────────┐
│ Public: View Blog           │
│ GET /api/comments/blog/:id? │
│ approved=true               │
│ Show only approved comments │
└─────────────────────────────┘
```

---

## Database Schema Relationship

```
┌──────────────────┐
│      Users       │
├──────────────────┤
│ _id              │ ◄──────────┐
│ name             │            │
│ email (unique)   │            │
│ password (hash)  │            │
│ role             │            │
│ createdAt        │            │
└──────────────────┘            │
                                │
                         author relationship
                                │
                      ┌─────────┴──────────┐
                      │                    │
                 ┌────▼──────────┐  ┌─────▼──────────┐
                 │     Blogs      │  │    Comments    │
                 ├────────────────┤  ├────────────────┤
                 │ _id            │  │ _id            │
                 │ title          │  │ text           │
                 │ subTitle       │  │ author         │
                 │ description    │  │ email          │
                 │ image          │  │ isApproved     │
                 │ category       │  │ blog (ref)─────┼──┐
                 │ isPublished    │  │ createdAt      │  │
                 │ author (ref)───┼──┤ updatedAt      │  │
                 │ views          │  └────────────────┘  │
                 │ createdAt      │                       │
                 │ updatedAt      │ ◄────────────────────┘
                 └────────────────┘
```

---

## Middleware Flow Diagram

```
┌──────────────┐
│ HTTP Request │
└──────┬───────┘
       │
       ▼
┌──────────────────────────────────┐
│ CORS Middleware                  │
│ Check origin: :5173              │
└──────┬───────────────────────────┘
       │ CORS OK? Continue
       │ CORS Fail? Return error
       ▼
┌──────────────────────────────────┐
│ Body Parser Middleware           │
│ Parse JSON, URL-encoded data     │
└──────┬───────────────────────────┘
       │
       ▼
┌──────────────────────────────────┐
│ Route Matcher                    │
│ Find matching route              │
└──────┬───────────────────────────┘
       │
       ├─────────────────────┬──────────────────────┐
       │ Public Route        │ Protected Route      │
       │ (No middleware)     │ (Auth + optional)    │
       │                     │                      │
       ▼                     ▼                      ▼
   ┌──────────┐      ┌──────────────────┐  ┌──────────────────┐
   │  Blog    │      │ authMiddleware   │  │ adminMiddleware  │
   │  List    │      │ Verify JWT Token │  │ Check role:admin │
   └──────────┘      └────────┬─────────┘  └────────┬─────────┘
                               │                     │
                               ▼                     ▼
                           ┌──────────┐      ┌─────────────┐
                           │ Dashboard│      │  Create     │
                           │  Stats   │      │  Blog       │
                           └──────────┘      └─────────────┘

                               │                     │
                               └──────────┬──────────┘
                                          │
                                          ▼
                              ┌────────────────────────┐
                              │ uploadMiddleware       │
                              │ (For file operations)  │
                              └────────────────────────┘
                                          │
                                          ▼
                              ┌────────────────────────┐
                              │ Route Controller       │
                              │ Handle business logic  │
                              └────────────────────────┘
                                          │
                                          ▼
                              ┌────────────────────────┐
                              │ MongoDB Query          │
                              │ Save/Read/Update data  │
                              └────────────────────────┘
                                          │
                                          ▼
                              ┌────────────────────────┐
                              │ Response (JSON)        │
                              │ Send to Client         │
                              └────────────────────────┘
```

---

## API Request/Response Cycle

### Successful Request
```
Client                  Server
  │                       │
  ├──────GET /blogs──────►│
  │                       ├─ Query DB
  │                       ├─ Format response
  │◄────200 + Data────────┤
  │                       │
```

### Failed Request (Auth Error)
```
Client                  Server
  │                       │
  ├─POST /blogs ─────────►│
  │ (No Token)            │
  │                       ├─ Check header
  │                       ├─ No token found
  │◄──401 Unauthorized───┤
  │                       │
```

### Failed Request (Admin Only)
```
Client                  Server
  │                       │
  ├─DELETE /blogs/:id ───►│
  │ (Valid token,         │
  │  but role=user)       ├─ Verify token ✓
  │                       ├─ Check role ✗
  │◄──403 Forbidden──────┤
  │                       │
```

---

## Data Flow Example: Create Blog

```
┌─────────────────────────────────────────────────────────────────┐
│                      Frontend (React)                            │
│  ┌─────────────┐      ┌──────────────┐      ┌──────────────┐   │
│  │ Login Form  ├─────►│ Dashboard    ├─────►│ AddBlog Form │   │
│  └─────────────┘      └──────────────┘      └──────┬───────┘   │
│                                                    │             │
│                                                    ▼             │
│                                            ┌──────────────┐     │
│                                            │ FormData:    │     │
│                                            │ - title      │     │
│                                            │ - subtitle   │     │
│                                            │ - content    │     │
│                                            │ - image      │     │
│                                            └──────┬───────┘     │
└─────────────────────────────────────────────────────┼────────────┘
                                                      │
                         POST /api/blogs              │
                         Content-Type: multipart/form-data
                         Authorization: Bearer TOKEN  │
                                                      ▼
┌─────────────────────────────────────────────────────────────────┐
│                      Backend (Express)                           │
│  ┌─────────────────┐  ┌─────────────┐  ┌─────────────────┐    │
│  │ Parse Request   │  │   Verify    │  │  Check Admin    │    │
│  │ FormData        │  │   JWT Token │  │  Role           │    │
│  └────────┬────────┘  └─────┬───────┘  └────────┬────────┘    │
│           │                │                    │              │
│           └────────────────┼────────────────────┘              │
│                            │                                   │
│                            ▼                                   │
│                  ┌──────────────────┐                          │
│                  │ Upload Image     │                          │
│                  │ to /uploads      │                          │
│                  └─────────┬────────┘                          │
│                            │                                   │
│                            ▼                                   │
│                  ┌──────────────────┐                          │
│                  │ Validate Input   │                          │
│                  │ (title, etc)     │                          │
│                  └─────────┬────────┘                          │
│                            │                                   │
│                            ▼                                   │
│                  ┌──────────────────┐                          │
│                  │ Create Blog Doc  │                          │
│                  │ {                │                          │
│                  │  title: "...",   │                          │
│                  │  image: "/u/...", │                          │
│                  │  author: userId, │                          │
│                  │  isPublished: false
│                  │ }                │                          │
│                  └─────────┬────────┘                          │
└─────────────────────────────┼──────────────────────────────────┘
                              │
                 Save to MongoDB
                              │
                    ┌─────────▼────────┐
                    │ blogs collection │
                    │ {new blog doc}   │
                    └──────────────────┘
                              │
                    Return 201 + JSON
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      Frontend (React)                            │
│  ┌──────────────────────────────────────┐                       │
│  │ {                                    │                       │
│  │   "message": "Blog created",         │                       │
│  │   "blog": {                          │                       │
│  │     "_id": "60d5ec49c1234...",       │                       │
│  │     "title": "My Blog",              │                       │
│  │     "image": "/uploads/image-123.jpg"│                       │
│  │   }                                  │                       │
│  │ }                                    │                       │
│  └─────────────┬──────────────────────┘                        │
│                │                                                │
│                ▼                                                │
│        Save blog ID to state
│        Redirect to ListBlog
│        Show success message
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## Authentication Token Lifecycle

```
1. Register/Login
   ┌────────────────┐
   │ Email/Password │
   └────────┬───────┘
            │
            ▼
   ┌────────────────────────────┐
   │ Create JWT Token           │
   │ {                          │
   │   id: userId,              │
   │   email: userEmail,        │
   │   role: 'admin',           │
   │   iat: timestamp,          │
   │   exp: timestamp+7days     │
   │ }                          │
   └────────┬───────────────────┘
            │
            ▼
   ┌────────────────────────────┐
   │ Return Token to Client     │
   │ eyJhbGciOiJIUzI1NiIs...    │
   └────────┬───────────────────┘


2. Store Token in Frontend
   ┌────────────────────────────┐
   │ localStorage.setItem(       │
   │   'token',                 │
   │   'eyJhbGciOiJIUzI1NiIs...'│
   │ )                          │
   └────────┬───────────────────┘
            │
            ▼
   ┌────────────────────────────┐
   │ Token Stored in Browser    │
   └────────┬───────────────────┘


3. Use Token in Protected Requests
   ┌────────────────────────────┐
   │ GET /api/dashboard/stats   │
   │ Authorization:             │
   │ Bearer eyJhbGciOiJIUzI1NiIs│
   └────────┬───────────────────┘
            │
            ▼
   ┌────────────────────────────┐
   │ authMiddleware Verifies    │
   │ - Extract token from header│
   │ - Decode token            │
   │ - Check signature         │
   │ - Check expiration        │
   └────────┬───────────────────┘
            │ Valid? Continue
            │ Invalid? Return 401
            ▼
   ┌────────────────────────────┐
   │ Process Request            │
   │ req.user = {               │
   │   id, email, role          │
   │ }                          │
   └────────┬───────────────────┘
            │
            ▼
   ┌────────────────────────────┐
   │ Return Protected Data      │
   └────────┬───────────────────┘


4. Token Expiration
   ┌────────────────────────────┐
   │ After 7 Days               │
   │ Token Expires              │
   └────────┬───────────────────┘
            │
            ▼
   ┌────────────────────────────┐
   │ Next Protected Request     │
   │ Returns 401 Unauthorized   │
   └────────┬───────────────────┘
            │
            ▼
   ┌────────────────────────────┐
   │ User Must Login Again      │
   │ Get New Token              │
   └────────────────────────────┘
```

---

## File Upload Flow

```
Frontend                  Backend              Filesystem
  │                          │                     │
  ├─POST /blogs ────────────►│                     │
  │ multipart/form-data      │                     │
  │ image: <binary>          │                     │
  │ title: "Blog"            │                     │
  │                          ├─ uploadMiddleware  │
  │                          ├─ Validate file    │
  │                          ├─ Check: JPEG/PNG/GIF
  │                          ├─ Check: < 5MB    │
  │                          │                   ├─ Save to
  │                          │                   │ /uploads/
  │                          │                   │ image-123.jpg
  │                          │◄──────────────────┤
  │                          │ Filename         │
  │                          ├─ Save blog doc   │
  │                          │ {image: "/u/.."}│
  │                          │                   │
  │◄─────201 Created─────────┤                   │
  │  blog: {image: url}      │                   │
  │                          │                   │
  └──Display Image────────────────────────────────────────►
     <img src="/uploads/image-123.jpg" />
```

---

## Error Handling Flow

```
┌─────────────────────────────┐
│ Request Comes In            │
└──────────┬──────────────────┘
           │
           ▼
┌─────────────────────────────┐
│ Middleware/Controller       │
│ Process Request             │
└──────┬──────────────────────┘
       │
       ├─ Success? ────┐
       │               │
       │ Error? ───┐   │
       │           │   │
       ▼           ▼   ▼
     Check      Pass  Catch Error
     Status    ┌─────────────────┐
     Code      │ Create Error    │
                │ Response:       │
     ┌────────►│ {               │
     │         │   message: "...",
     │         │   error: "..."  │
     │         │ }               │
     │         └────┬────────────┘
     │              │
     ▼              ▼
   ┌────┐      ┌────────┐
   │200 │      │  4xx/  │
   │201 │      │  5xx   │
   │204 │      └────────┘
   └────┘           │
     │              ▼
     │         ┌─────────────────┐
     └────────►│ Send Response   │
               │ (JSON + Status) │
               └────────┬────────┘
                        │
                        ▼
                ┌─────────────────┐
                │ Client Receives │
                │ JSON Error      │
                └─────────────────┘
```

---

## Performance Considerations

```
Request Optimization:
│
├─ HTTP Compression (CORS headers)
│
├─ Database Indexing
│  └─ email (unique), category, isPublished
│
├─ Pagination (Future enhancement)
│  └─ GET /api/blogs?page=1&limit=10
│
├─ Caching (Can be added)
│  └─ Cache recent blogs, stats
│
└─ Load Balancing (Production)
   └─ Multiple server instances behind load balancer
```

---

**This architecture provides**:
- ✅ Clear separation of concerns
- ✅ Scalable structure
- ✅ Security through middleware
- ✅ Error handling at each layer
- ✅ Database integration via Mongoose
- ✅ File upload capability
- ✅ JWT authentication flow
