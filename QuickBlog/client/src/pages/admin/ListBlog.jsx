import React, { useEffect, useState } from 'react'
import BlogTableItem from '../../components/admin/BlogTableItem'
import { blogAPI } from '../../services/api'
import Loader from '../../components/Loader'

const ListBlog = () => {

  const [blogs, setBlogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [filter, setFilter] = useState('all')

  const fetchBlogs = async () => {
    try {
      setLoading(true)
      setError(null)
      let status = ''
      if (filter === 'published') status = 'published'
      else if (filter === 'draft') status = 'draft'
      
      const data = await blogAPI.getAll('', status)
      setBlogs(data.blogs || [])
    } catch (err) {
      setError(err.message || 'Failed to fetch blogs')
      console.error('Blogs fetch error:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchBlogs()
  }, [filter])

  if (loading) {
    return <Loader />
  }

  return (
    <div className='flex-1 pt-5 px-5 sm:pt-12 sm:pl-16 bg-blue-50/50'>
      <div className='flex justify-between items-center max-w-4xl mb-4'>
        <h1>All Blogs</h1>
        <div className='flex gap-2'>
          <button 
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded text-sm font-medium transition-all ${
              filter === 'all' 
                ? 'bg-primary text-white' 
                : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
            }`}
          >
            All
          </button>
          <button 
            onClick={() => setFilter('published')}
            className={`px-4 py-2 rounded text-sm font-medium transition-all ${
              filter === 'published' 
                ? 'bg-green-600 text-white' 
                : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
            }`}
          >
            Published
          </button>
          <button 
            onClick={() => setFilter('draft')}
            className={`px-4 py-2 rounded text-sm font-medium transition-all ${
              filter === 'draft' 
                ? 'bg-orange-600 text-white' 
                : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
            }`}
          >
            Drafts
          </button>
        </div>
      </div>

      {error && (
        <div className='mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded max-w-4xl'>
          {error}
        </div>
      )}

      {blogs.length === 0 ? (
        <div className="max-w-4xl bg-white rounded-lg shadow p-6 text-center text-gray-500">
          No blogs found
        </div>
      ) : (
        <div className="relative h-4/5 mt-4 max-w-4xl overflow-x-auto bg-white scrollbar-hide rounded-lg shadow">
          <table className="w-full text-sm text-gray-500">
            <thead className="text-gray-600 text-xs uppercase text-left">
              <tr>
                <th scope="col" className="px-2 py-4 xl:px-6">
                  #
                </th>
                <th scope="col" className="px-2 py-4">
                  Blog Title
                </th>
                <th scope="col" className="px-2 py-4 max-sm:hidden">
                  Date
                </th>
                <th scope="col" className="px-2 py-4 max-sm:hidden">
                  Status
                </th>
                <th scope="col" className="px-2 py-4">
                  Action
                </th>
              </tr> 
            </thead>
              
            <tbody>
              {blogs.map((blog, index) => {
                return <BlogTableItem key={blog._id} blog={blog} index={index + 1} fetchBlogs={fetchBlogs}/>
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default ListBlog