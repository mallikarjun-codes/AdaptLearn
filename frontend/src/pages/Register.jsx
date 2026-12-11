import React, { useState, useContext } from 'react';
import { AuthContext } from '../store/AuthContext';
import { Link } from 'react-router-dom';
import { UserPlus, Eye, EyeOff, Loader2, Sparkles } from 'lucide-react';
import AdaptLearnLogo from '../components/AdaptLearnLogo';

const Register = () => {
  const { register } = useContext(AuthContext);
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setSubmitting(true);
    try {
      await register(formData.name.trim(), formData.email.trim(), formData.password);
    } catch (err) {
      setError(err.response?.data?.error || 'Error registering');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      width: '100vw',
      backgroundColor: 'transparent',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '2rem',
      position: 'relative',
      zIndex: 10
    }}>
      <div className="card fade-in" style={{ width: '100%', maxWidth: '440px', padding: '2.5rem 2rem' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '2rem' }}>
          <AdaptLearnLogo size={48} />
          <h2 style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--brown-dark)', marginTop: '0.75rem', marginBottom: '0.2rem' }}>
            Create Account
          </h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--brown-muted)' }}>
            Join AdaptLearn to accelerate your algorithm mastery.
          </p>
        </div>

        {error && (
          <div style={{ backgroundColor: '#FEE2E2', color: '#DC2626', padding: '0.75rem', borderRadius: 'var(--radius-md)', marginBottom: '1.25rem', textAlign: 'center', fontSize: '0.84rem' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div>
            <label style={{ color: 'var(--brown-dark)', fontWeight: 600, fontSize: '0.84rem' }}>Full Name</label>
            <input 
              type="text" 
              className="input-control" 
              placeholder="Enter your full name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required 
            />
          </div>

          <div>
            <label style={{ color: 'var(--brown-dark)', fontWeight: 600, fontSize: '0.84rem' }}>Email Address</label>
            <input 
              type="email" 
              className="input-control" 
              placeholder="e.g. learner@example.com"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              required 
            />
          </div>

          <div>
            <label style={{ color: 'var(--brown-dark)', fontWeight: 600, fontSize: '0.84rem' }}>Password</label>
            <div style={{ position: 'relative' }}>
              <input 
                type={showPassword ? 'text' : 'password'}
                className="input-control" 
                placeholder="Minimum 6 characters"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                style={{ paddingRight: '2.75rem' }}
                required 
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                style={{
                  position: 'absolute',
                  right: '0.75rem',
                  top: '50%',
                  transform: 'translateY(-62%)',
                  color: 'var(--brown-muted)',
                  display: 'flex',
                  alignItems: 'center'
                }}
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </div>

          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.45rem',
            padding: '0.6rem 0.85rem',
            borderRadius: 'var(--radius-md)',
            backgroundColor: 'var(--teal-soft)',
            border: '1px solid var(--teal-border)',
            color: 'var(--teal)',
            fontSize: '0.76rem',
            fontWeight: 600,
            marginBottom: '1rem'
          }}>
            <Sparkles size={14} style={{ flexShrink: 0 }} />
            <span>You can switch between Beginner, Intermediate & Pro tracks anytime inside your Learning Path.</span>
          </div>

          <button type="submit" disabled={submitting} className="btn-teal" style={{ width: '100%', padding: '0.75rem', fontSize: '0.92rem' }}>
            {submitting ? <Loader2 size={18} className="animate-spin" /> : <UserPlus size={18} />}
            <span>{submitting ? 'Creating Account...' : 'Start Learning'}</span>
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '1.5rem', color: 'var(--brown-muted)', fontSize: '0.84rem' }}>
          Already have an account? <Link to="/login" style={{ fontWeight: 700, color: 'var(--teal)' }}>Sign in</Link>
        </div>
      </div>
    </div>
  );
};

export default Register;
