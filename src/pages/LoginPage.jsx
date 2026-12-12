import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';

export default function LoginPage({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const handleRealLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (!isSupabaseConfigured || !supabase) {
        throw new Error('Live backend not connected yet. Use the Demo Login buttons below to test!');
      }

      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (authError) throw authError;

      // Fetch user role from profiles table (defaults to student if not set)
      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', data.user.id)
        .single();

      const role = profile?.role || 'student';
      onLogin({ id: data.user.id, email: data.user.email, role });
      navigate(role === 'judge' ? '/judge' : '/');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = (role) => {
    onLogin({
      id: `demo-${role}`,
      email: role === 'judge' ? 'judge@arjunsetu.demo' : 'student@arjunsetu.demo',
      role,
    });
    navigate(role === 'judge' ? '/judge' : '/');
  };

  return (
    <div style={{ maxWidth: '450px', margin: '2.5rem auto', padding: '1.5rem', backgroundColor: '#ffffff', borderRadius: '8px', border: '1px solid #cbd5e1' }}>
      <h1 style={{ marginTop: 0 }}>Sign In to Arjun Setu</h1>
      <p style={{ color: '#475569' }}>Log in as a student builder or hackathon judge.</p>

      {error && (
        <div style={{ padding: '0.75rem', backgroundColor: '#fee2e2', color: '#991b1b', borderRadius: '6px', marginBottom: '1rem' }}>
          {error}
        </div>
      )}

      <form onSubmit={handleRealLogin}>
        <label htmlFor="email"><strong>Email</strong></label>
        <input
          id="email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@college.edu"
          style={{ width: '100%', padding: '0.6rem', marginTop: '0.3rem', marginBottom: '1rem', boxSizing: 'border-box' }}
        />

        <label htmlFor="password"><strong>Password</strong></label>
        <input
          id="password"
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          style={{ width: '100%', padding: '0.6rem', marginTop: '0.3rem', marginBottom: '1rem', boxSizing: 'border-box' }}
        />

        <button
          type="submit"
          disabled={loading}
          style={{ width: '100%', padding: '0.7rem', backgroundColor: '#0f172a', color: '#ffffff', fontWeight: 'bold', border: 'none', borderRadius: '6px', cursor: 'pointer' }}
        >
          {loading ? 'Signing in...' : 'Sign In'}
        </button>
      </form>

      <hr style={{ margin: '1.5rem 0', borderColor: '#e2e8f0' }} />

      <div>
        <p style={{ fontSize: '0.9rem', color: '#475569', marginTop: 0 }}>
          <strong>Quick Demo Access</strong> (test role permissions right now):
        </p>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button
            type="button"
            onClick={() => handleDemoLogin('student')}
            style={{ flex: 1, padding: '0.6rem', backgroundColor: '#e2e8f0', color: '#0f172a', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}
          >
            Login as Student
          </button>
          <button
            type="button"
            onClick={() => handleDemoLogin('judge')}
            style={{ flex: 1, padding: '0.6rem', backgroundColor: '#2563eb', color: '#ffffff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}
          >
            Login as Judge
          </button>
        </div>
      </div>
    </div>
  );
}