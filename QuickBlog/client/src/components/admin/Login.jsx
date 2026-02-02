import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../services/AuthContext.jsx'

const Login = () => {

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (!email || !password) {
        setError('Please fill in all fields');
        return;
      }

      await login(email, password);
      navigate('/admin');
    } catch (err) {
      setError(err.message || 'Login failed. Please try again.');
      console.error('Login error:', err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className='flex items-center justify-center h-screen'>
      <div className='w-full max-w-sm p-6 max-md:m-6 border border-primary/30 rounded-lg shadow-xl shadow-primary/15'>
        <div className='flex flex-col items-center justify-center'>
          <div className='w-full py-6 text-center'>
            <h1 className='text-3xl font-bold'><span className='text-primary'>Admin</span> Login</h1>
            <p className='font-light'>Enter your credentials to access the admin panel</p>
          </div>
          
          {error && (
            <div className='w-full mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded text-sm'>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className='mt-6 w-full sm:max-w-md text-gray-600'>  
            <div className='flex flex-col'>
              <label>Email</label>
              <input 
                onChange={(e) => setEmail(e.target.value)} 
                value={email} 
                type="email" 
                required 
                className='mb-6 p-2 border-b-2 border-gray-300 outline-none' 
                placeholder='your email id'
                disabled={loading}
              />
            </div>
            <div className='flex flex-col'>
              <label>Password</label>
              <input 
                onChange={(e) => setPassword(e.target.value)} 
                value={password} 
                type="password" 
                required 
                className='mb-6 p-2 border-b-2 border-gray-300 outline-none' 
                placeholder='your password'
                disabled={loading}
              />
            </div>
            <button 
              type='submit' 
              disabled={loading}
              className='w-full font-medium bg-primary text-white py-3 rounded mt-4 cursor-pointer hover:bg-primary/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed'
            >
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </form>

          <p className='text-sm text-gray-600 mt-6'>
            Demo Account: admin@test.com / password123
          </p>
        </div>
      </div>
    </div>
  )
}

export default Login