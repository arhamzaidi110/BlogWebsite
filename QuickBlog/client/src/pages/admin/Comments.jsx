import React, { useEffect, useState } from 'react'
import CommentTableItem from '../../components/admin/CommentTableItem';
import { commentAPI } from '../../services/api';
import Loader from '../../components/Loader';

const Comments = () => {

  const [comments, setComments] = useState([]);
  const [filter, setFilter] = useState('Not Approved');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchComments = async () => {
    try {
      setLoading(true);
      setError(null);
      const approved = filter === 'Approved' ? true : false;
      const data = await commentAPI.getAll(approved);
      setComments(data.comments || []);
    } catch (err) {
      setError(err.message || 'Failed to fetch comments');
      console.error('Comments fetch error:', err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchComments();
  }, [filter])

  if (loading) {
    return <Loader />;
  }

  return (
    <div className='flex-1 pt-5 px-5 sm:pt-12 sm:pl-16 bg-blue-50/50'>
      <div className='flex justify-between items-center max-w-3xl'>
        <h1>Comments</h1>
        <div className='flex gap-4'>
          <button 
            onClick={() => setFilter('Approved')} 
            className={`shadow-custom-sm border rounded-full px-4 py-1 cursor-pointer text-xs font-medium transition-all ${
              filter === 'Approved' 
                ? 'bg-green-100 text-green-700 border-green-300' 
                : 'text-gray-700 hover:bg-gray-50'
            }`}
          >
            Approved ({comments.length})
          </button>

          <button 
            onClick={() => setFilter('Not Approved')} 
            className={`shadow-custom-sm border rounded-full px-4 py-1 cursor-pointer text-xs font-medium transition-all ${
              filter === 'Not Approved' 
                ? 'bg-orange-100 text-orange-700 border-orange-300' 
                : 'text-gray-700 hover:bg-gray-50'
            }`}
          >
            Not Approved ({comments.length})
          </button>
        </div>
      </div>

      {error && (
        <div className='mt-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded max-w-3xl'>
          {error}
        </div>
      )}

      {comments.length === 0 ? (
        <div className="max-w-3xl bg-white rounded-lg shadow p-6 text-center text-gray-500 mt-4">
          No {filter.toLowerCase()} comments found
        </div>
      ) : (
        <div className='relative h-4/5 mt-4 max-w-3xl overflow-x-auto bg-white scrollbar-hide rounded-lg shadow'>
          <table className="w-full text-sm text-gray-500">
            <thead className="text-gray-700 text-xs uppercase text-left bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3">
                  Blog Title & Comment
                </th>
                <th scope="col" className="px-6 py-3 max-sm:hidden">
                  DATE
                </th>
                <th scope="col" className="px-6 py-3">
                  ACTIONS
                </th>
              </tr>
            </thead>

            <tbody>
              {comments.map((comment, index) => (
                <CommentTableItem 
                  key={comment._id} 
                  comment={comment} 
                  index={index + 1} 
                  fetchComments={fetchComments} 
                />
              ))}
            </tbody>

          </table>

        </div>
      )}
    </div>
  )
}

export default Comments