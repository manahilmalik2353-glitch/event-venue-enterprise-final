import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const result = await login(email, password);
    setLoading(false);

    if (result.ok) {
      navigate('/dashboard');
    } else {
      setError(result.message);
    }
  };

  return (
    <div className="login-page">
      <div className="login-left">
        <div className="orb" style={{ width: 220, height: 220, top: -60, right: -60, background: 'rgba(201,162,75,0.18)' }}></div>
        <div className="orb" style={{ width: 140, height: 140, bottom: 60, left: -40, background: 'rgba(248,241,214,0.12)', animationDelay: '2s' }}></div>
        <span className="spark" style={{ top: '18%', left: '12%', fontSize: 22 }}>✦</span>
        <span className="spark" style={{ top: '70%', right: '15%', fontSize: 16, animationDelay: '1s' }}>✦</span>
        <span className="spark" style={{ top: '45%', right: '8%', fontSize: 12, animationDelay: '2s' }}>✦</span>

        <h1>
          Where every celebration finds its{' '}
          <span className="script">perfect place.</span>
        </h1>
        <p>
          Manage wedding halls, conference rooms, banquets and outdoor spaces
          across all your branches, beautifully and in one place.
        </p>
      </div>

      <div className="login-right">
        <form className="login-box" onSubmit={handleSubmit}>
          <Link to="/" className="back-link">← Back to home</Link>

          <h2>Welcome back 👋</h2>
          <p className="sub">Login to manage your venues</p>

          {error && <div className="error-msg">{error}</div>}

          <div className="input-group">
            <label>Email</label>
            <div className="input-wrap">
              <Mail size={18} className="icon" />
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="input-group">
            <label>Password</label>
            <div className="input-wrap">
              <Lock size={18} className="icon" />
              <input
                type={showPass ? 'text' : 'password'}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button type="button" className="eye-btn" onClick={() => setShowPass(!showPass)}>
                {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', justifyContent: 'center', opacity: loading ? 0.7 : 1 }}
            disabled={loading}
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>

          <div className="demo-box">
            <b>Test logins</b> (password: admin123)<br />
            Super Admin: super@venue.com<br />
            Branch Admin: branch@venue.com<br />
            Branch User: staff@venue.com
          </div>
        </form>
      </div>
    </div>
  );
}