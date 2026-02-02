import React, { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { assets, blogCategories } from '../../assets/assets'
import Quill from 'quill';
import { blogAPI } from '../../services/api';

const AddBlog = () => {

  const editorRef = useRef(null);
  const quillRef = useRef(null);
  const navigate = useNavigate();

  const [image, setImage] = useState(false);
  const [title, setTitle] = useState('');
  const [subtitle, setSubTitle] = useState('');
  const [category, setCategory] = useState('Technology');
  const [isPublished, setIsPublished] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const generateContent = async () => {
    // Integrate AI content generation here
  }

  const onSubmitHandler = async (e) => {
    e.preventDefault();
    
    try {
      setError('');
      setSuccess('');
      setLoading(true);

      // Get content from Quill editor
      const content = quillRef.current.root.innerHTML;

      // Validation
      if (!title.trim()) {
        setError('Blog title is required');
        return;
      }
      if (!subtitle.trim()) {
        setError('Blog subtitle is required');
        return;
      }
      if (!content.trim() || content === '<p><br></p>') {
        setError('Blog description is required');
        return;
      }
      if (!image) {
        setError('Blog thumbnail image is required');
        return;
      }

      // Create FormData
      const formData = new FormData();
      formData.append('title', title);
      formData.append('subTitle', subtitle);
      formData.append('description', content);
      formData.append('category', category);
      formData.append('isPublished', isPublished);
      formData.append('image', image);

      // Make API call
      await blogAPI.create(formData);
      
      setSuccess('Blog created successfully!');
      
      // Reset form
      setTitle('');
      setSubTitle('');
      setCategory('Technology');
      setIsPublished(false);
      setImage(false);
      quillRef.current.setContents([]);

      // Redirect after 2 seconds
      setTimeout(() => {
        navigate('/admin/listBlog');
      }, 2000);

    } catch (err) {
      setError(err.message || 'Failed to create blog');
      console.error('Blog creation error:', err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    // Initiate quill only once
    if (!quillRef.current && editorRef.current) {
      quillRef.current = new Quill(editorRef.current, { theme: 'snow' })	
    }
  }, [])

  return (
    <form onSubmit={onSubmitHandler} className='flex-1 text-gray-600 overflow-scroll h-full bg-blue-50/50'>
      <div className='bg-white w-full p-4 md:p-10 sm:m-10 shadow rounded max-w-3xl'>
        
        {error && (
          <div className='mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded'>
            {error}
          </div>
        )}

        {success && (
          <div className='mb-4 p-3 bg-green-100 border border-green-400 text-green-700 rounded'>
            {success}
          </div>
        )}

        <p>Upload thumbnail</p>
        <label htmlFor="image">
          <img 
            src={!image ? assets.upload_area : URL.createObjectURL(image)} 
            alt="uploaded-image" 
            className='mt-2 h-16 rounded cursor-pointer object-cover'
          />
          <input 
            onChange={(e) => setImage(e.target.files[0])} 
            type="file" 
            id="image" 
            hidden 
            required
            disabled={loading}
          />
        </label>

        <p className='mt-4'>Blog title</p>
        <input 
          type="text" 
          placeholder='Type here' 
          required 
          className='w-full max-w-lg mt-2 p-2 border border-gray-300 outline-none rounded' 
          onChange={e => setTitle(e.target.value)} 
          value={title}
          disabled={loading}
        />

        <p className='mt-4'>Blog subtitle</p>
        <input 
          type="text" 
          placeholder='Type here' 
          required 
          className='w-full max-w-lg mt-2 p-2 border border-gray-300 outline-none rounded' 
          onChange={e => setSubTitle(e.target.value)} 
          value={subtitle}
          disabled={loading}
        />

        <p className='mt-4'>Blog description</p>
        <div className='relative max-w-lg h-74 pb-16 sm:pb-10 pt-2'>
          <div ref={editorRef}></div>
          <button 
            type='button' 
            onClick={generateContent} 
            className='absolute bottom-1 right-2 ml-2 text-xs text-white bg-black/70 px-4 py-1.5 rounded hover:underline cursor-pointer disabled:opacity-50'
            disabled={loading}
          >
            Generate with AI
          </button>
        </div>

        <p className='mt-4'>Blog Category</p>
        <select 
          onChange={e => setCategory(e.target.value)} 
          value={category}
          name='category' 
          className='mt-2 px-3 py-2 text-gray-500 border border-gray-300 outline-none rounded'
          disabled={loading}
        >
          <option value="">Select category</option>
          {blogCategories.filter(cat => cat !== 'All').map((item, index) => (
            <option key={index} value={item}>{item}</option>
          ))}
        </select>

        <div className='flex gap-2 mt-4'>
          <p>Publish Now</p>
          <input 
            type="checkbox" 
            checked={isPublished} 
            className='scale-125 cursor-pointer' 
            onChange={e => setIsPublished(e.target.checked)}
            disabled={loading}
          />
        </div>

        <button 
          type="submit" 
          disabled={loading}
          className='mt-8 w-40 h-10 bg-primary text-white text-sm rounded cursor-pointer hover:bg-primary/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed'
        >
          {loading ? 'Creating...' : 'Add Blog'}
        </button>
      </div>
    </form>
  )
}

export default AddBlog