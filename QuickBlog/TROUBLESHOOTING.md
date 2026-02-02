# QuickBlog - Troubleshooting & FAQ

## Common Issues & Solutions

---

## 🔴 MongoDB Issues

### Issue: "Cannot connect to MongoDB"
**Error Message**: `MongooseError: Cannot connect to MongoDB`

**Causes & Solutions**:
1. **MongoDB not running**
   ```bash
   # Check if MongoDB is running
   # Windows: Look for MongoDB in Services
   # macOS: brew services list
   # Linux: sudo systemctl status mongod
   
   # Start MongoDB
   mongod
   ```

2. **Wrong connection string**
   ```bash
   # Check .env file
   MONGODB_URI=mongodb://localhost:27017/quickblog
   
   # For MongoDB Atlas
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/quickblog?retryWrites=true&w=majority
   ```

3. **Firewall blocking**
   - Check firewall settings
   - Allow port 27017 for local MongoDB
   - For Atlas, whitelist IP address

---

### Issue: "Port 27017 already in use"
**Solution**:
```bash
# Find process using port 27017
lsof -i :27017

# Kill the process
kill -9 <PID>

# Or use different port in connection string
MONGODB_URI=mongodb://localhost:27018/quickblog
```

---

### Issue: "Authentication failed"
**For MongoDB Atlas**:
1. Check username and password
2. Password might contain special characters - URL encode them
   - Use special char encoder online
   - Replace @ with %40, # with %23, etc.
3. Ensure IP is whitelisted in Atlas

---

## 🔴 Server Issues

### Issue: "Port 5000 already in use"
**Error**: `EADDRINUSE: address already in use :::5000`

**Solutions**:
```bash
# Option 1: Find and kill process
lsof -i :5000
kill -9 <PID>

# Option 2: Use different port
# Update .env
PORT=5001
# Restart server

# Option 3: Windows Command Prompt
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```

---

### Issue: "Cannot find module"
**Error**: `Cannot find module 'express'`

**Solution**:
```bash
cd server
npm install

# Or reinstall all
rm -rf node_modules
npm install
```

---

### Issue: "Node command not found"
**Solution**:
1. Install Node.js from https://nodejs.org
2. Verify installation:
   ```bash
   node --version
   npm --version
   ```
3. Restart terminal after installation

---

### Issue: "Server crashes on startup"
**Check for**:
1. Syntax errors in code
2. Missing dependencies
3. Environment variables not set
4. Database not accessible

**Debug**:
```bash
# Run with detailed logging
NODE_DEBUG=* npm run dev

# Check for errors in console output
```

---

## 🔴 Authentication Issues

### Issue: "401 Unauthorized"
**Error**: `{"message": "No token provided"}`

**Causes**:
1. Token not sent in request
2. Wrong header format
3. Token expired

**Solutions**:
```javascript
// Correct format
headers: {
  'Authorization': 'Bearer YOUR_TOKEN_HERE'
}

// Wrong formats (don't use)
// 'Authorization': 'YOUR_TOKEN_HERE'  ❌
// 'Authorization': 'Token YOUR_TOKEN_HERE'  ❌
// 'Bearer': 'YOUR_TOKEN_HERE'  ❌
```

---

### Issue: "403 Forbidden"
**Error**: `{"message": "Admin access required"}`

**Causes**:
- User role is not 'admin'

**Solution**:
- Create new admin account or change user role in database
  ```javascript
  // In MongoDB
  db.users.updateOne(
    { email: "user@example.com" },
    { $set: { role: "admin" } }
  )
  ```

---

### Issue: "Invalid token"
**Error**: `{"message": "Invalid token"}`

**Causes**:
1. Token is corrupted/malformed
2. Token signed with different secret
3. Token expired (7 days)

**Solutions**:
1. Login again to get new token
2. Check JWT_SECRET is same in .env
3. Implement token refresh mechanism (future enhancement)

---

### Issue: "Cannot read property 'id' of undefined"
**Cause**: `req.user` is undefined (authMiddleware didn't run)

**Solution**:
- Ensure route has `authMiddleware` in the route definition
  ```javascript
  // Correct
  router.get('/stats', authMiddleware, adminMiddleware, getDashboardStats);
  
  // Wrong
  router.get('/stats', getDashboardStats);
  ```

---

## 🔴 Blog Issues

### Issue: "Cannot find blog"
**Error**: `{"message": "Blog not found"}`

**Causes**:
1. Blog ID is wrong
2. Blog was deleted
3. ID format is invalid (not MongoDB ObjectId)

**Solution**:
```bash
# Check blog exists in database
db.blogs.findOne({ _id: ObjectId("YOUR_ID") })

# Get all blogs
db.blogs.find()
```

---

### Issue: "File upload fails"
**Error**: `{"message": "Invalid file type"}`

**Causes**:
1. Wrong file format
2. File too large

**Solutions**:
```bash
# Allowed: JPEG, PNG, GIF
# Max size: 5MB

# If changing limits, edit server/middleware/upload.js
limits: { fileSize: 10 * 1024 * 1024 } // 10MB
```

---

### Issue: "Image not displaying"
**Cause**: Wrong path in frontend

**Solution**:
```javascript
// Correct - use API base URL
<img src={`http://localhost:5000${blog.image}`} />
// or if blog.image = "/uploads/image.jpg"

// When deployed
<img src={`${API_BASE}${blog.image}`} />
```

---

### Issue: "Cannot update blog"
**Error**: `{"message": "Blog not found"}` on update

**Causes**:
1. Blog ID is invalid
2. User is not admin
3. Blog was deleted

**Solution**:
- Verify blog ID and user permissions

---

## 🔴 Comments Issues

### Issue: "Comments not showing"
**Cause**: Comments not approved

**Solution**:
```javascript
// Only show approved comments to public
GET /api/comments/blog/:blogId?approved=true

// Admin can see all
GET /api/comments?approved=false
```

---

### Issue: "Cannot approve comment"
**Error**: `{"message": "Unauthorized"}`

**Cause**: User is not admin

**Solution**:
- Login as admin
- Include valid admin token in header

---

## 🔴 CORS Issues

### Issue: "CORS Error - Access-Control-Allow-Origin"
**Error**: `Access to XMLHttpRequest ... blocked by CORS policy`

**Cause**: Frontend URL doesn't match CLIENT_URL in backend .env

**Solutions**:
1. Check frontend is running on correct port (5173)
2. Update .env in server:
   ```
   CLIENT_URL=http://localhost:5173
   ```
3. Restart server after changing .env

---

### Issue: "Preflight request fails"
**Error**: `OPTIONS request returns error`

**Solution**:
- CORS middleware must be before routes
- Check server.js has cors configured:
  ```javascript
  app.use(cors({
    origin: config.clientUrl,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization']
  }));
  ```

---

## 🔴 Database Issues

### Issue: "Duplicate key error"
**Error**: `E11000 duplicate key error`

**Cause**: Trying to create record with duplicate unique field

**Solution**:
```bash
# For email duplicates
db.users.deleteOne({ email: "duplicate@example.com" })

# Or use different email for testing
```

---

### Issue: "Cannot save document"
**Error**: `ValidationError: xxx is required`

**Cause**: Missing required field

**Solution**:
- Send all required fields in request
- Check model definition for required fields

---

### Issue: "Document size too large"
**Error**: `BsonObjectTooLarge`

**Cause**: Blog description/content too large

**Solutions**:
1. Keep descriptions reasonable (< 1MB)
2. Remove unnecessary HTML from Quill editor
3. Implement content chunking (advanced)

---

## 🔴 Frontend Integration Issues

### Issue: "API call returns undefined"
**Cause**: Async/await or Promise not handled

**Solution**:
```javascript
// Correct
const data = await fetch(...).then(r => r.json());

// Or
const response = await fetch(...);
const data = await response.json();

// Wrong
const data = fetch(...); // Missing await or .then()
```

---

### Issue: "Token not persisting"
**Cause**: Not saving to localStorage or localStorage cleared

**Solution**:
```javascript
// Save after login
localStorage.setItem('token', data.token);

// Retrieve on page load
const token = localStorage.getItem('token');

// Check if localStorage enabled
console.log(typeof(Storage)); // Should be 'object'
```

---

### Issue: "Page redirects to login infinitely"
**Cause**: Token check always failing

**Solution**:
```javascript
// Check auth logic in App.jsx
const token = localStorage.getItem('token');
const isAuthenticated = !!token; // Should be true/false

// Verify endpoint
GET /api/auth/profile
Authorization: Bearer {token}
```

---

## 🟡 Performance Issues

### Issue: "Requests are slow"
**Solutions**:
1. Check database is indexed:
   ```bash
   db.blogs.createIndex({ email: 1 })
   db.blogs.createIndex({ category: 1 })
   db.blogs.createIndex({ isPublished: 1 })
   ```

2. Add caching (future feature)
3. Implement pagination
4. Compress responses

---

### Issue: "High CPU usage"
**Causes**:
1. Infinite loops in code
2. Too many database queries
3. Memory leak

**Solution**:
- Check server logs
- Review recent code changes
- Monitor database connections

---

## 🟡 Development Issues

### Issue: "Hot reload not working"
**Cause**: Nodemon not running

**Solution**:
```bash
# Use dev script (with nodemon)
npm run dev

# Instead of
npm start

# Install nodemon if missing
npm install --save-dev nodemon
```

---

### Issue: "Changes not reflected"
**Causes**:
1. Server not restarted
2. Browser cache
3. Different port running

**Solutions**:
1. Restart server: Stop (Ctrl+C) and `npm run dev`
2. Clear browser cache: Ctrl+Shift+Delete
3. Check correct port: http://localhost:5000

---

## ✅ FAQ - Frequently Asked Questions

### Q: How do I change the port?
**A**: Update PORT in `.env` file and restart server
```
PORT=5001
```

---

### Q: How do I use MongoDB Atlas instead of local?
**A**: 
1. Create account at https://www.mongodb.com/cloud/atlas
2. Create cluster and get connection string
3. Update `.env`:
   ```
   MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/quickblog
   ```

---

### Q: Can I delete all data?
**A**: Yes, but be careful!
```bash
# Delete all blogs
db.blogs.deleteMany({})

# Delete all comments
db.comments.deleteMany({})

# Delete all users
db.users.deleteMany({})

# Drop entire database
db.dropDatabase()
```

---

### Q: How do I backup the database?
**A**:
```bash
# Export to JSON
mongoexport --db quickblog --collection blogs --out blogs.json

# Import from JSON
mongoimport --db quickblog --collection blogs --file blogs.json
```

---

### Q: How long is token valid?
**A**: 7 days (configurable in authController.js)
```javascript
{ expiresIn: '7d' } // Change to '24h', '30d', etc.
```

---

### Q: Can I change password requirements?
**A**: Yes, in `server/controllers/authController.js`
```javascript
if (password.length < 6) {
  return res.status(400).json({ message: 'Min 6 chars' });
}
// Change to 8, 10, etc.
```

---

### Q: How do I reset admin password?
**A**: Update directly in database
```bash
db.users.updateOne(
  { email: "admin@example.com" },
  { $set: { password: "HASHED_PASSWORD" } }
)

# Or delete and recreate admin
db.users.deleteOne({ email: "admin@example.com" })
# Then register again
```

---

### Q: How many blogs can I store?
**A**: MongoDB supports millions of documents
- Practical limit depends on server resources
- Add pagination at ~100-1000 per page

---

### Q: Can I add more fields to Blog?
**A**: Yes, update `server/models/Blog.js`
```javascript
const blogSchema = new mongoose.Schema({
  // ... existing fields ...
  tags: [String],           // Add this
  readTime: Number,         // Add this
  // ... more fields
});
```

---

### Q: How do I enable HTTPS?
**A**: Requires SSL certificate
- Use reverse proxy (nginx)
- Or use deployment platform (Heroku, Railway)
- They provide free SSL

---

### Q: Can I have multiple admins?
**A**: Yes, but currently all registered users become admins
- Modify registration to set `role: 'user'` by default
- Add role selection for super admin

---

### Q: How do I prevent SQL injection?
**A**: Using Mongoose prevents this automatically
- Mongoose sanitizes inputs
- Use `.findById()` instead of raw queries
- Validate input with validator library

---

### Q: Is my password safe?
**A**: Yes, bcryptjs hashes with 10 salt rounds
- Password never stored as plain text
- Even developers can't see original password

---

## 🆘 Getting Help

### If you encounter an issue:

1. **Check error message carefully**
   - Error message usually points to the issue
   - Search error in this guide

2. **Check console logs**
   - Server logs show what's happening
   - Frontend console (F12) shows network errors

3. **Check .env file**
   - Most issues are configuration related
   - Verify all required variables are set

4. **Check database connection**
   - Run `mongosh` and verify MongoDB
   - Try connecting with MongoDB Compass

5. **Review recent changes**
   - What changed since it worked last?
   - Undo changes to test

6. **Clear cache and restart**
   - Stop server
   - Clear node_modules: `rm -rf node_modules`
   - Reinstall: `npm install`
   - Restart server

7. **Check file paths**
   - Paths should be absolute when needed
   - Check `/uploads` folder exists

---

## 📞 Support Resources

- **Node.js**: https://nodejs.org/docs
- **Express**: https://expressjs.com/en/starter/faq.html
- **MongoDB**: https://docs.mongodb.com/manual
- **Mongoose**: https://mongoosejs.com/docs
- **JWT**: https://jwt.io/introduction

---

**Last Updated**: January 2025
**Version**: 1.0.0
