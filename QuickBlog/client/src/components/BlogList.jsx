import React, { useState, useEffect } from 'react'
import { blogCategories } from '../assets/assets'
import { motion } from 'motion/react'  
import BlogCard from './BlogCard';
import { blogAPI } from '../services/api';
import Loader from './Loader';

const BlogList = () => {

    const [menu , setMenu] = useState("All");
    const [blogs, setBlogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchBlogs = async () => {
      try {
        setLoading(true);
        setError(null);
        // Get only published blogs
        const data = await blogAPI.getAll('', 'published');
        setBlogs(data.blogs || []);
      } catch (err) {
        setError(err.message || 'Failed to fetch blogs');
        console.error('Blogs fetch error:', err);
        setBlogs([]);
      } finally {
        setLoading(false);
      }
    }

    useEffect(() => {
      fetchBlogs();
    }, []);

    if (loading) {
      return <Loader />;
    }

    const filteredBlogs = blogs.filter((blog) => 
      menu === "All" ? true : blog.category === menu
    );

  return (
    <div>
        <div className='flex justify-center gap-4 sm:gap-8 my-10 relative'>
            {blogCategories.map((item) => (
                <div key={item} className='relative'>
                    <button onClick={() => setMenu(item)} className={`cursor-pointer text-gray-500 ${menu === item && 'text-white px-4 pt-0.5' }`   }>
                         {item}
                         {menu === item &&(<motion.div layoutId='underline'  transition={{type: 'spring', stiffness: 500, damping: 30}}  className='absolute left-0 right-0 top-0  h-7 -z-1 bg-primary rounded-full'></motion.div>)}
                    </button>
                </div>
            ))}
        </div>
        {error && (
          <div className='text-center text-red-600 py-4'>
            {error}
          </div>
        )}
        {filteredBlogs.length === 0 ? (
          <div className='text-center text-gray-500 py-12'>
            No blogs found in this category
          </div>
        ) : (
          <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-8 mb-24 mx-8 sm:mx-16 xl:mx-40 '>
              {filteredBlogs.map((blog) => <BlogCard key={blog._id} blog={blog} />)}
          </div>
        )}
    </div>
  )
}

export default BlogList