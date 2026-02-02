import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom';
import { assets } from '../assets/assets';
import Navbar from '../components/Navbar';
import Moment from 'moment';
import Footer from '../components/Footer';
import Loader from '../components/Loader';
import { blogAPI, commentAPI } from '../services/api';

const Blog = () => {

  const {id} = useParams();

  const [data, setData] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [content, setContent] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchBlogData = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await blogAPI.getById(id);
      setData(data.blog);
    } catch (err) {
      setError(err.message || 'Failed to fetch blog');
      console.error('Blog fetch error:', err);
    } finally {
      setLoading(false);
    }
  }

  const fetchComments = async () => {
    try {
      const data = await commentAPI.getByBlog(id, true);
      setComments(data.comments || []);
    } catch (err) {
      console.error('Comments fetch error:', err);
      setComments([]);
    }
  };

  const addComment = async (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !content.trim()) {
      alert('Please fill all fields');
      return;
    }
    try {
      setSubmitting(true);
      await commentAPI.create({
        blog: id,
        author: name,
        email: email,
        text: content
      });
      setName('');
      setEmail('');
      setContent('');
      await fetchComments();
      alert('Comment submitted! It will be visible after approval.');
    } catch (err) {
      alert('Failed to submit comment: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  }

  useEffect(() => {
    if (id) {
      fetchBlogData();
      fetchComments();
    }
  }, [id]);

  return loading ? (
    <Loader />
  ) : error ? (
    <div>
      <Navbar />
      <div className='max-w-3xl mx-auto mt-20 p-6 text-center text-red-600'>
        <p>{error}</p>
      </div>
      <Footer />
    </div>
  ) : data ? (
    <div className='relative'>
    <img src={assets.gradientBackground} alt="background image" className='absolute -top-50 -z-1 opacity-50' />
    <Navbar />
      
    <div className='text-center mt-20 text-gray-600'>
      <p className='text-primary font-medium py-4'>Published on {Moment(data.createdAt).format('MMMM Do YYYY')}</p>
      <h1 className='text-2xl sm:text-5xl font-semibold max-w-2xl mx-auto text-gray-800 '>{data.title}</h1>
      <h2 className='my-5 max-w-lg truncate mx-auto'>{data.subTitle}</h2>
      <p className='inline-block py-1 px-4 rounded-full mb-6 border text-sm border-primary/35 bg-primary/5 font-medium text-primary'>{data.author?.name || 'Anonymous'}</p>

    </div>


    <div className='mx-5 max-w-5xl md:mx-auto my-10 mt-6 '>
      <img 
        src={`http://localhost:5000${data.image}`} 
        alt="blog cover" 
        className='rounded-3xl mb-5 w-full object-cover'
        style={{ aspectRatio: '16 / 9' }}
      />
      <div className='rich-text max-w-3xl mx-auto' dangerouslySetInnerHTML={{__html: data.description}}></div>

      {/* comment Section */}

      <div className='mt-14 mb-10 max-w-3xl mx-auto'>
      <p className='font-semibold mb-4'>Comments ({comments.length}) </p>
        <div className='flex flex-col gap-4 '>
          {comments.length === 0 ? (
            <p className='text-gray-500 text-sm'>No comments yet. Be the first to comment!</p>
          ) : (
            comments.map((item, index)=>(
              <div key={index} className='relative bg-primary/2 border border-primary/5 max-w-xl p-4 rounded text-gray-600'>
                <div className='flex items-center gap-2 mb-2'>
                  <img src={assets.user_icon} alt="icon" className='w-6' />
                  <p className='font-medium'>{item.author}</p>
                </div>
                <p className='text-sm max-w-md ml-8'>{item.text}</p> 
                <div className='absolute right-4 bottom-3 flex items-center gap-2 text-xs'>{Moment(item.createdAt).fromNow()}</div>
              </div>  
            ))
          )}
        </div>
      </div>

          {/* Add comment section */}
          <div className='max-w-3xl mx-auto'>
            <p className='font-semibold mb-4'>Add your Comment</p> 
            <form onSubmit={addComment} className='flex flex-col items-start gap-4 max-w-lg'>

            <input 
              onChange={(e)=> setName(e.target.value)} 
              value={name} 
              type="text" 
              placeholder='Name' 
              required 
              disabled={submitting}
              className='w-full p-2 border border-gray-300 rounded outline-none disabled:opacity-50'
            />

            <input 
              onChange={(e)=> setEmail(e.target.value)} 
              value={email} 
              type="email" 
              placeholder='Email' 
              required 
              disabled={submitting}
              className='w-full p-2 border border-gray-300 rounded outline-none disabled:opacity-50'
            />

            <textarea 
              onChange={(e)=> setContent(e.target.value)} 
              value={content} 
              placeholder='Your Comment' 
              required 
              disabled={submitting}
              className='w-full p-2 border border-gray-300 rounded outline-none h-48 disabled:opacity-50'
            ></textarea>

            <button 
              type='submit' 
              disabled={submitting}
              className='bg-primary text-white px-8 p-2  hover:scale-102 transition-all rounded cursor-pointer disabled:opacity-50'
            >
              {submitting ? 'Submitting...' : 'Submit'}
            </button>
            </form>
          </div>

          {/* Share button */}
          <div className='my-24 max-w-3xl mx-auto'>
            <p className='font-semibold my-4'>Share this artical on social media</p>
            <div className='flex'>
              <img src={assets.facebook_icon} width={50} alt="Facebook" />
              <img src={assets.twitter_icon} width={50} alt="Twitter" />
              <img src={assets.googleplus_icon} width={50} alt="googleplus" />
            </div>
          </div>
    </div>

    <Footer />
    </div>
  ) : (
    <Loader />
  );
}

export default Blog