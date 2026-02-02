import React from 'react'
import { useNavigate } from 'react-router-dom';

const BlogCard = ({blog}) => {

    const {title, description, category, _id, image} = blog;
    const navigate = useNavigate();
    const imageUrl = image.startsWith('http') ? image : `http://localhost:5000${image}`;

  return (
    <div onClick={() => navigate(`/blog/${_id}`)} className='w-full rounded-lg shadow overflow-hidden cursor-pointer hover:scale-102 hover:shadow-primary/25 duration-300'>
        <img src={imageUrl} alt="img" className='aspect-video object-cover' />
        <span className='ml-5 mt-4 px-3 py-1 inline-block bg-primary/20 rounded-full text-primary text-xs'>{category}</span>
        <div className='p-5'>
        <h5 className='mb-2 font-medium text-gray-900'>{title}</h5>
        <p className='mb-3 text-xs text-gray-500' dangerouslySetInnerHTML={{"__html": description.slice(0,80)}}></p>
        </div>
    </div>
  )
}

export default BlogCard