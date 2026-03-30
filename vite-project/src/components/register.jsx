import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const AuthForm = () => {
  const [isLogin, setIsLogin] = useState(false);
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    role: 'student',
  });
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setLoading(true);

    const endpoint = isLogin ? '/login' : '/register';
    const url = `http://localhost:5000${endpoint}`;
    const body = isLogin
      ? { username: formData.username, password: formData.password }
      : formData;

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (response.ok) {
        if (isLogin) {
          const role = data.user.role;
          localStorage.setItem('token', data.token);
          localStorage.setItem('user', JSON.stringify(data.user));

          // Redirect based on role
          switch (role) {
            case 'student':
              navigate('/student');
              break;
            case 'teacher':
              navigate('/teacher');
              break;
            case 'admin':
              navigate('/admin');
              break;
            default:
              setMessage('✅ Login successful, but role unknown');
          }
        } else {
          setMessage('✅ Registration successful! You can now log in.');
          setFormData({ username: '', password: '', role: 'student' });
        }
      } else {
        setMessage(`❌ Error: ${data.message}`);
      }
    } catch (error) {
      setMessage('❌ Network error – could not reach backend');
    } finally {
      setLoading(false);
    }
  };

  // Toggle between login and register
  const toggleMode = () => {
    setIsLogin(!isLogin);
    setMessage('');
    setFormData({ username: '', password: '', role: 'student' });
  };

  // Inline styles (organized for clarity)
  const styles = {
    container: {
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
      padding: '20px',
    },
    card: {
      backgroundColor: '#ffffff',
      borderRadius: '10px',
      boxShadow: '0 10px 40px rgba(0,0,0,0.1)',
      padding: '40px',
      width: '100%',
      maxWidth: '400px',
      transition: 'transform 0.3s ease',
    },
    title: {
      textAlign: 'center',
      marginBottom: '30px',
      color: '#333',
      fontSize: '28px',
      fontWeight: '600',
    },
    inputGroup: {
      marginBottom: '20px',
    },
    label: {
      display: 'block',
      marginBottom: '8px',
      color: '#555',
      fontSize: '14px',
      fontWeight: '500',
    },
    input: {
      width: '100%',
      padding: '12px 15px',
      border: '1px solid #ddd',
      borderRadius: '5px',
      fontSize: '16px',
      transition: 'border-color 0.3s, box-shadow 0.3s',
      outline: 'none',
      boxSizing: 'border-box',
    },
    inputFocus: {
      borderColor: '#667eea',
      boxShadow: '0 0 0 3px rgba(102,126,234,0.1)',
    },
    select: {
      width: '100%',
      padding: '12px 15px',
      border: '1px solid #ddd',
      borderRadius: '5px',
      fontSize: '16px',
      backgroundColor: '#fff',
      cursor: 'pointer',
      outline: 'none',
      transition: 'border-color 0.3s, box-shadow 0.3s',
    },
    button: {
      width: '100%',
      padding: '12px',
      backgroundColor: '#667eea',
      color: '#fff',
      border: 'none',
      borderRadius: '5px',
      fontSize: '16px',
      fontWeight: '600',
      cursor: 'pointer',
      transition: 'background-color 0.3s, transform 0.1s',
      marginTop: '10px',
    },
    buttonHover: {
      backgroundColor: '#5a67d8',
    },
    buttonDisabled: {
      opacity: 0.6,
      cursor: 'not-allowed',
    },
    toggleText: {
      textAlign: 'center',
      marginTop: '20px',
      color: '#666',
      fontSize: '14px',
    },
    toggleButton: {
      background: 'none',
      border: 'none',
      color: '#667eea',
      textDecoration: 'underline',
      cursor: 'pointer',
      fontSize: '14px',
      fontWeight: '500',
      padding: 0,
    },
    message: {
      marginTop: '20px',
      padding: '10px',
      borderRadius: '5px',
      textAlign: 'center',
      fontSize: '14px',
      backgroundColor: message?.startsWith('✅') ? '#e6fffa' : '#fff5f5',
      color: message?.startsWith('✅') ? '#276749' : '#c53030',
      border: message?.startsWith('✅') ? '1px solid #9ae6b4' : '1px solid #feb2b2',
    },
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.title}>{isLogin ? 'Welcome Back' : 'Create Account'}</h2>

        <form onSubmit={handleSubmit}>
          {/* Username field */}
          <div style={styles.inputGroup}>
            <label style={styles.label}>Username</label>
            <input
              type="text"
              name="username"
              value={formData.username}
              onChange={handleChange}
              required
              style={styles.input}
              onFocus={(e) => (e.target.style.borderColor = styles.inputFocus.borderColor)}
              onBlur={(e) => (e.target.style.borderColor = '#ddd')}
              placeholder="Enter your username"
            />
          </div>

          {/* Password field */}
          <div style={styles.inputGroup}>
            <label style={styles.label}>Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              style={styles.input}
              onFocus={(e) => (e.target.style.borderColor = styles.inputFocus.borderColor)}
              onBlur={(e) => (e.target.style.borderColor = '#ddd')}
              placeholder="Enter your password"
            />
          </div>

          {/* Role dropdown (only for registration) */}
          {!isLogin && (
            <div style={styles.inputGroup}>
              <label style={styles.label}>Role</label>
              <select
                name="role"
                value={formData.role}
                onChange={handleChange}
                style={styles.select}
                onFocus={(e) => (e.target.style.borderColor = styles.inputFocus.borderColor)}
                onBlur={(e) => (e.target.style.borderColor = '#ddd')}
              >
                <option value="student">Student</option>
                <option value="teacher">Teacher</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          )}

          {/* Submit button */}
          <button
            type="submit"
            disabled={loading}
            style={{
              ...styles.button,
              ...(loading ? styles.buttonDisabled : {}),
            }}
            onMouseEnter={(e) => !loading && (e.target.style.backgroundColor = styles.buttonHover.backgroundColor)}
            onMouseLeave={(e) => !loading && (e.target.style.backgroundColor = styles.button.backgroundColor)}
          >
            {loading ? 'Processing...' : isLogin ? 'Log In' : 'Register'}
          </button>
        </form>

        {/* Toggle between login/register */}
        <div style={styles.toggleText}>
          {isLogin ? "Don't have an account? " : 'Already have an account? '}
          <button onClick={toggleMode} style={styles.toggleButton}>
            {isLogin ? 'Register here' : 'Login here'}
          </button>
        </div>

        {/* Status message */}
        {message && <div style={styles.message}>{message}</div>}
      </div>
    </div>
  );
};

export default AuthForm;