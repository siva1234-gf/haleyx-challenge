import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  
  const navigate = useNavigate();

  useEffect(() => {
    localStorage.removeItem('auth_token'); // Clear token when visiting login page
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    // Simulate real auth by creating a token
    localStorage.setItem('auth_token', 'super_secret_token');
    navigate('/');
  };

  return (
    <div className="auth-page">
      <div className="auth-decoration deco-1"></div>
      <div className="auth-decoration deco-2"></div>
      
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-logo">⚡</div>
          <h1 className="auth-title">
            {isLogin ? 'Welcome back' : 'Create an account'}
          </h1>
          <p className="auth-subtitle">
            {isLogin 
              ? 'Enter your details to access your workflows.' 
              : 'Sign up to start automating your tasks instantly.'}
          </p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          {!isLogin && (
            <div className="auth-fg">
              <label>Full Name</label>
              <input 
                type="text" 
                className="auth-input" 
                placeholder="John Doe" 
                value={name}
                onChange={(e) => setName(e.target.value)}
                required={!isLogin}
              />
            </div>
          )}
          
          <div className="auth-fg">
            <label>Email Address</label>
            <input 
              type="email" 
              className="auth-input" 
              placeholder="you@example.com" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          
          <div className="auth-fg">
            <label>
              Password
              {isLogin && <span className="forgot-pass">Forgot Password?</span>}
            </label>
            <input 
              type="password" 
              className="auth-input" 
              placeholder="••••••••" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          
          <button type="submit" className="auth-btn">
            {isLogin ? 'Sign In' : 'Sign Up'}
          </button>
        </form>

        <div className="auth-divider">or continue with</div>

        <div className="auth-social">
          <button className="social-btn">
            G Google
          </button>
          <button className="social-btn">
            GH GitHub
          </button>
        </div>

        <div className="auth-switch">
          {isLogin ? "Don't have an account?" : "Already have an account?"}
          <span onClick={() => setIsLogin(!isLogin)}>
            {isLogin ? 'Sign up' : 'Sign in'}
          </span>
        </div>
      </div>
    </div>
  );
}
