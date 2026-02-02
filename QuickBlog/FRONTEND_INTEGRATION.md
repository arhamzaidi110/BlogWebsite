# Frontend Integration Checklist

After the backend is complete, use this checklist to connect your frontend to the backend API.

## Phase 1: Authentication Setup

### [ ] Login Component Updates
- **File**: [client/src/components/admin/Login.jsx](client/src/components/admin/Login.jsx)
- [ ] Add state for errors
- [ ] Import `useNavigate` from react-router-dom
- [ ] Add API call to `/api/auth/login`
- [ ] Store token in localStorage
- [ ] Redirect to `/admin` on success
- [ ] Handle error messages

**Example**:
```javascript
const handleSubmit = async (e) => {
  e.preventDefault();
  try {
    const response = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await response.json();
    if (response.ok) {
      localStorage.setItem('token', data.token);
      navigate('/admin');
    } else {
      // Show error
    }
  } catch (error) {
    // Handle error
  }
};
```

### [ ] Auth Context/State Management
- [ ] Create AuthContext for global auth state
- [ ] Store token, user, isAuthenticated
- [ ] Add logout functionality
- [ ] Add protected route wrapper

### [ ] App.jsx Updates
- [ ] Create Protected Route component
- [ ] Check authentication before showing admin routes
- [ ] Use token from localStorage/context

**Example**:
```javascript
<Route path='/admin' element={isAuthenticated ? <Layout /> : <Login />}>
  <Route index element={<Dashboard />} />
  <Route path='addBlog' element={<AddBlog />} />
  {/* ... other routes */}
</Route>
```

---

## Phase 2: Dashboard Implementation

### [ ] Dashboard.jsx Updates
- **File**: [client/src/pages/admin/Dashboard.jsx](client/src/pages/admin/Dashboard.jsx)
- [ ] Remove dummy `dashboard_data` import
- [ ] Add API call to `/api/dashboard/stats`
- [ ] Parse response: `stats.blogs`, `stats.draftBlogs`, `stats.comments`
- [ ] Handle loading state
- [ ] Handle error state

**Example**:
```javascript
const fetchDashboard = async () => {
  const token = localStorage.getItem('token');
  const response = await fetch('http://localhost:5000/api/dashboard/stats', {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  const data = await response.json();
  setDashboardData({
    blogs: data.stats.blogs,
    comments: data.stats.comments,
    drafts: data.stats.draftBlogs,
    recentBlogs: data.recentBlogs
  });
};
```

---

## Phase 3: Blog Management

### [ ] AddBlog.jsx Updates
- **File**: [client/src/pages/admin/AddBlog.jsx](client/src/pages/admin/AddBlog.jsx)
- [ ] Remove generateContent stub (or implement later)
- [ ] Get Quill editor content: `quillRef.current.root.innerHTML`
- [ ] Create FormData with all fields
- [ ] Add API call to POST `/api/blogs`
- [ ] Show success message and redirect
- [ ] Handle validation errors
- [ ] Clear form on success

**Example**:
```javascript
const onSubmitHandler = async (e) => {
  e.preventDefault();
  const content = quillRef.current.root.innerHTML;
  
  const formData = new FormData();
  formData.append('title', title);
  formData.append('subTitle', subtitle);
  formData.append('description', content);
  formData.append('category', category);
  formData.append('isPublished', isPublished);
  formData.append('image', image);

  const token = localStorage.getItem('token');
  const response = await fetch('http://localhost:5000/api/blogs', {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${token}` },
    body: formData
  });
  
  if (response.ok) {
    // Navigate to ListBlog
    navigate('/admin/listBlog');
  }
};
```

### [ ] ListBlog.jsx Updates
- **File**: [client/src/pages/admin/ListBlog.jsx](client/src/pages/admin/ListBlog.jsx)
- [ ] Remove `blog_data` import
- [ ] Add API call to GET `/api/blogs`
- [ ] Map response to setBlogs
- [ ] Add search/filter by category
- [ ] Add refresh functionality
- [ ] Handle loading and error states

**Example**:
```javascript
const fetchBlogs = async () => {
  const token = localStorage.getItem('token');
  const response = await fetch('http://localhost:5000/api/blogs', {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  const data = await response.json();
  setBlogs(data.blogs);
};
```

### [ ] BlogTableItem.jsx Updates
- **File**: [client/src/components/admin/BlogTableItem.jsx](client/src/components/admin/BlogTableItem.jsx)
- [ ] Add delete button handler → DELETE `/api/blogs/:id`
- [ ] Add edit button handler → PUT `/api/blogs/:id`
- [ ] Add publish/unpublish button → PATCH `/api/blogs/:id/publish` or `/unpublish`
- [ ] Show status badge (Published/Draft)
- [ ] Format date properly

**Example**:
```javascript
const handleDelete = async () => {
  if (window.confirm('Delete this blog?')) {
    const token = localStorage.getItem('token');
    await fetch(`http://localhost:5000/api/blogs/${blog._id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    fetchBlogs(); // Refresh list
  }
};

const handlePublish = async () => {
  const token = localStorage.getItem('token');
  await fetch(`http://localhost:5000/api/blogs/${blog._id}/publish`, {
    method: 'PATCH',
    headers: { 'Authorization': `Bearer ${token}` }
  });
  fetchBlogs();
};
```

---

## Phase 4: Comments Management

### [ ] Comments.jsx Updates
- **File**: [client/src/pages/admin/Comments.jsx](client/src/pages/admin/Comments.jsx)
- [ ] Remove `comments_data` import
- [ ] Add API call to GET `/api/comments?approved=true/false`
- [ ] Filter based on `filter` state
- [ ] Show comment count
- [ ] Add refresh button
- [ ] Handle loading/error states

**Example**:
```javascript
const fetchComments = async () => {
  const token = localStorage.getItem('token');
  const approved = filter === 'Approved' ? 'true' : 'false';
  const response = await fetch(
    `http://localhost:5000/api/comments?approved=${approved}`,
    { headers: { 'Authorization': `Bearer ${token}` } }
  );
  const data = await response.json();
  setComments(data.comments);
};
```

### [ ] CommentTableItem.jsx Updates
- **File**: [client/src/components/admin/CommentTableItem.jsx](client/src/components/admin/CommentTableItem.jsx)
- [ ] Add delete button → DELETE `/api/comments/:id`
- [ ] Add approve button → PATCH `/api/comments/:id/approve`
- [ ] Add unapprove button → PATCH `/api/comments/:id/unapprove`
- [ ] Show approval status
- [ ] Format date properly
- [ ] Show commenter name and email

**Example**:
```javascript
const handleApprove = async () => {
  const token = localStorage.getItem('token');
  await fetch(`http://localhost:5000/api/comments/${comment._id}/approve`, {
    method: 'PATCH',
    headers: { 'Authorization': `Bearer ${token}` }
  });
  fetchComments();
};

const handleDelete = async () => {
  if (window.confirm('Delete this comment?')) {
    const token = localStorage.getItem('token');
    await fetch(`http://localhost:5000/api/comments/${comment._id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    fetchComments();
  }
};
```

### [ ] Blog.jsx - Public Blog Page
- **File**: [client/src/pages/Blog.jsx](client/src/pages/Blog.jsx)
- [ ] Get blog ID from URL params
- [ ] Add API call to GET `/api/blogs/:id`
- [ ] Display blog content
- [ ] Show comments (GET `/api/comments/blog/:id?approved=true`)
- [ ] Add comment form (POST `/api/comments/:id`)
- [ ] Handle loading states

---

## Phase 5: Public Blog Pages

### [ ] BlogList.jsx Updates
- **File**: [client/src/components/BlogList.jsx](client/src/components/BlogList.jsx)
- [ ] Add API call to GET `/api/blogs?status=published`
- [ ] Add filtering by category
- [ ] Show loading state
- [ ] Handle errors gracefully

### [ ] Home.jsx Updates
- **File**: [client/src/pages/Home.jsx](client/src/pages/Home.jsx)
- [ ] Fetch featured/recent blogs from API
- [ ] Display blog cards
- [ ] Add search functionality

---

## Phase 6: Utilities & Helpers

### [ ] Create API Service
Create `client/src/services/api.js`:
```javascript
const API_BASE = 'http://localhost:5000/api';

export const getToken = () => localStorage.getItem('token');

export const apiCall = async (endpoint, options = {}) => {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers
  };
  
  if (token && options.method !== 'GET') {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers
  });
  
  if (!response.ok) throw new Error('API call failed');
  return response.json();
};
```

### [ ] Create Auth Service
Create `client/src/services/auth.js`:
```javascript
export const login = (email, password) =>
  apiCall('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password })
  });

export const register = (name, email, password, confirmPassword) =>
  apiCall('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name, email, password, confirmPassword })
  });
```

### [ ] Create Blog Service
Create `client/src/services/blog.js`:
```javascript
export const getBlogs = (category, status) =>
  apiCall(`/blogs?category=${category}&status=${status}`);

export const getBlog = (id) =>
  apiCall(`/blogs/${id}`);

export const createBlog = (formData) =>
  apiCall('/blogs', {
    method: 'POST',
    body: formData,
    headers: { 'Authorization': `Bearer ${getToken()}` }
  });

export const updateBlog = (id, data) =>
  apiCall(`/blogs/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data)
  });

export const deleteBlog = (id) =>
  apiCall(`/blogs/${id}`, { method: 'DELETE' });

export const publishBlog = (id) =>
  apiCall(`/blogs/${id}/publish`, { method: 'PATCH' });
```

---

## Phase 7: Error Handling & Validation

### [ ] Add Error Boundaries
- [ ] Create ErrorBoundary component
- [ ] Wrap admin routes with error handling
- [ ] Show user-friendly error messages

### [ ] Input Validation
- [ ] Validate email format
- [ ] Validate password strength
- [ ] Validate blog title/description length
- [ ] Show validation errors to user

### [ ] Network Error Handling
- [ ] Handle network timeouts
- [ ] Handle server errors (5xx)
- [ ] Add retry functionality
- [ ] Show connection status

---

## Phase 8: Loading & UX

### [ ] Loading States
- [ ] Use existing Loader.jsx component
- [ ] Show loading during API calls
- [ ] Disable buttons during submission
- [ ] Show skeleton loaders

### [ ] Success Messages
- [ ] Show toast/modal on successful operations
- [ ] Auto-hide after 3-5 seconds
- [ ] Redirect on success where appropriate

### [ ] Confirm Dialogs
- [ ] Confirm before delete
- [ ] Confirm before publish
- [ ] Prevent accidental actions

---

## Phase 9: Testing

### [ ] Manual Testing Checklist
- [ ] [ ] Can register new admin
- [ ] [ ] Can login with credentials
- [ ] [ ] Can create new blog
- [ ] [ ] Can upload blog image
- [ ] [ ] Can publish blog
- [ ] [ ] Can unpublish blog
- [ ] [ ] Can edit blog
- [ ] [ ] Can delete blog
- [ ] [ ] Can view all blogs
- [ ] [ ] Can view blog detail
- [ ] [ ] Can filter blogs by category
- [ ] [ ] Can add comment
- [ ] [ ] Can view comments
- [ ] [ ] Can approve comment
- [ ] [ ] Can delete comment
- [ ] [ ] Dashboard shows correct stats
- [ ] [ ] Recent blogs display on dashboard

### [ ] API Testing
- [ ] Test all endpoints with Postman
- [ ] Test error responses
- [ ] Test validation errors
- [ ] Test authentication errors

---

## Phase 10: Deployment Prep

### [ ] Environment Configuration
- [ ] Create production .env file
- [ ] Update API_BASE for production
- [ ] Update CORS settings

### [ ] Build Frontend
```bash
cd client
npm run build
```

### [ ] Deploy Backend
- [ ] Choose hosting (Heroku, Railway, Render)
- [ ] Set environment variables
- [ ] Test API endpoints on production

### [ ] Deploy Frontend
- [ ] Choose hosting (Vercel, Netlify)
- [ ] Update API endpoints
- [ ] Deploy built files

---

## Progress Tracking

| Phase | Status | Notes |
|-------|--------|-------|
| 1. Authentication | ⬜ | Start here |
| 2. Dashboard | ⬜ | After auth works |
| 3. Blog Management | ⬜ | Core feature |
| 4. Comments | ⬜ | Essential for interaction |
| 5. Public Pages | ⬜ | After blog management |
| 6. Utilities | ⬜ | Optional but recommended |
| 7. Error Handling | ⬜ | Improve UX |
| 8. Loading & UX | ⬜ | Polish |
| 9. Testing | ⬜ | Verify everything |
| 10. Deployment | ⬜ | Go live! |

---

## Resources

- **API Reference**: See [API_REFERENCE.md](API_REFERENCE.md)
- **Setup Guide**: See [SETUP.md](SETUP.md)
- **Backend Docs**: See [server/README.md](server/README.md)
- **Project Structure**: See [STRUCTURE.md](STRUCTURE.md)

---

**Created**: January 2025
**Total Phases**: 10
**Estimated Time**: 2-3 days for experienced dev, 1 week for learners
