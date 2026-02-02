import React, { useState } from 'react'
import { assets } from '../../assets/assets';
import { blogAPI } from '../../services/api';

const BlogTableItem = ({ blog, fetchBlogs, index }) => {

  const { title, createdAt, _id, isPublished } = blog;
  const [loading, setLoading] = useState(false);
  const BlogDate = new Date(createdAt);

  const handlePublishToggle = async () => {
    try {
      setLoading(true);
      if (isPublished) {
        await blogAPI.unpublish(_id);
      } else {
        await blogAPI.publish(_id);
      }
      fetchBlogs();
    } catch (err) {
      console.error('Publish error:', err);
      alert('Failed to update publish status: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this blog?')) {
      try {
        setLoading(true);
        await blogAPI.delete(_id);
        fetchBlogs();
      } catch (err) {
        console.error('Delete error:', err);
        alert('Failed to delete blog: ' + err.message);
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <tr className='border-y border-gray-300 hover:bg-gray-50'>
      <th className='px-2 py-4'>{index}</th>
      <td className='px-2 py-4 font-medium text-gray-700'>{title}</td>
      <td className='px-2 py-4 max-sm:hidden'>{BlogDate.toDateString()}</td>
      <td className='px-2 py-4 max-sm:hidden'>
        <p className={isPublished ? "text-green-600 font-medium" : "text-orange-700 font-medium"}>
          {isPublished ? "Published" : "Draft"}
        </p>
      </td>
      <td className='px-2 py-4 flex text-xs gap-3'>
        <button 
          onClick={handlePublishToggle}
          disabled={loading}
          className='border px-3 py-1 mt-1 rounded cursor-pointer hover:bg-gray-100 transition-all disabled:opacity-50'
        >
          {isPublished ? "Unpublish" : "Publish"}
        </button>
        <button
          onClick={handleDelete}
          disabled={loading}
          className='disabled:opacity-50'
        >
          <img 
            src={assets.cross_icon} 
            className='w-5 hover:scale-110 transition-all cursor-pointer' 
            alt="delete"
          />
        </button>
      </td>
    </tr>
  )
}

export default BlogTableItem