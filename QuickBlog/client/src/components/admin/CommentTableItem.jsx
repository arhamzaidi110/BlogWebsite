import React, { useState } from 'react'
import { assets } from '../../assets/assets';
import { commentAPI } from '../../services/api';

const CommentTableItem = ({comment, fetchComments}) => {

    const {blog, createdAt , _id, isApproved, text, author, email} = comment;
    const [loading, setLoading] = useState(false);
    const BlogDate = new Date(createdAt);

    const handleApprove = async () => {
      try {
        setLoading(true);
        await commentAPI.approve(_id);
        await fetchComments();
      } catch (err) {
        alert('Failed to approve comment: ' + err.message);
      } finally {
        setLoading(false);
      }
    }

    const handleDelete = async () => {
      if (!window.confirm('Are you sure you want to delete this comment?')) return;
      try {
        setLoading(true);
        await commentAPI.delete(_id);
        await fetchComments();
      } catch (err) {
        alert('Failed to delete comment: ' + err.message);
      } finally {
        setLoading(false);
      }
    }

  return (
    <tr className='border-y border-gray-300'>
        <td className='px-6 py-4'>
        <b className='font-medium text-gray-600'>Blog</b> : {blog?.title || 'Unknown Blog'} <br /><br />
        <b className='font-medium text-gray-600'>Name</b> : {author} <br />
        <b className='font-medium text-gray-600'>Email</b> : {email} <br />
        <b className='font-medium text-gray-600'>Comment</b> : {text}
        </td>
        <td className='px-6 py-4 max-sm:hidden'>{BlogDate.toLocaleDateString()}</td>
        <td className='px-6 py-4'>
            <div className='inline-flex items-center gap-4'>
                {   !isApproved ? 
                <img 
                  src={assets.tick_icon} 
                  className='w-5 hover:scale-110 transition-all cursor-pointer' 
                  alt="Approve" 
                  onClick={handleApprove}
                  style={{ opacity: loading ? 0.5 : 1, pointerEvents: loading ? 'none' : 'auto' }}
                /> : 
                <p className='text-xs border border-green-600 bg-green-100 text-green-600 rounded-full px-3 py-1' >Approved</p>
                }
                <img 
                  src={assets.bin_icon} 
                  alt="Delete" 
                  className='w-5 hover:scale-110 transition-all cursor-pointer'
                  onClick={handleDelete}
                  style={{ opacity: loading ? 0.5 : 1, pointerEvents: loading ? 'none' : 'auto' }}
                />
            </div>
         
        </td>
    </tr>
  )
}

export default CommentTableItem