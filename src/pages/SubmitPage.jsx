import { useState } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';

export default function SubmitPage({ user }) {
  const [formData, setFormData] = useState({
    title: '',
    theme: 'Sustainability',
    tagline: '',
    source_url: '',
    tech_stack: '',
    what_it_built: '',
    what_it_missed: '',
    scalability_notes: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState(null);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setStatus(null);

    const payload = {
      ...formData,
      tech_stack: formData.tech_stack
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean),
    };

    try {
      if (isSupabaseConfigured && supabase) {
        const { error } = await supabase.functions.invoke('submit-project', {
          body: payload,
        });
        if (error) throw error;
      }

      setStatus({
        type: 'success',
        message: isSupabaseConfigured
          ? 'Project submitted to Arjun Setu database!'
          : 'Demo Mode: Project validated and ready! (Will save to database once Member 2 connects Supabase).',
      });
      setFormData({
        title: '',
        theme: 'Sustainability',
        tagline: '',
        source_url: '',
        tech_stack: '',
        what_it_built: '',
        what_it_missed: '',
        scalability_notes: '',
      });
    } catch (err) {
      setStatus({
        type: 'error',
        message: err.message || 'Failed to submit project. Check all required fields.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const inputStyle = {
    width: '100%',
    padding: '0.6rem',
    marginTop: '0.3rem',
    marginBottom: '1rem',
    fontSize: '1rem',
    borderRadius: '4px',
    border: '1px solid #cbd5e1',
    boxSizing: 'border-box',
  };

  return (
    <div style={{ maxWidth: '700px', margin: '1.5rem auto', padding: '1.5rem', backgroundColor: '#ffffff', borderRadius: '8px', border: '1px solid #cbd5e1' }}>
      <h1 style={{ marginTop: 0 }}>Submit a Hackathon Project</h1>
      <p style={{ color: '#475569' }}>
        Help future teams avoid repeating old work by documenting both what your team built and what remains unsolved.
      </p>

      {!user && (
        <div style={{ padding: '0.75rem', backgroundColor: '#fef3c7', color: '#92400e', borderRadius: '6px', marginBottom: '1rem' }}>
          Tip: Log in first so your team owns this submission when live backend security (RLS) is active.
        </div>
      )}

      {status && (
        <div style={{
          padding: '1rem',
          borderRadius: '6px',
          marginBottom: '1rem',
          backgroundColor: status.type === 'success' ? '#dcfce7' : '#fee2e2',
          color: status.type === 'success' ? '#166534' : '#991b1b',
        }}>
          {status.message}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <label htmlFor="title"><strong>Project Title *</strong></label>
        <input id="title" name="title" required value={formData.title} onChange={handleChange} placeholder="e.g., MediQueue AI" style={inputStyle} />

        <label htmlFor="theme"><strong>Theme *</strong></label>
        <select id="theme" name="theme" value={formData.theme} onChange={handleChange} style={inputStyle}>
          <option value="Sustainability">Sustainability</option>
          <option value="Healthcare">Healthcare</option>
          <option value="Smart Agriculture">Smart Agriculture</option>
          <option value="EdTech & Campus">EdTech & Campus</option>
          <option value="FinTech">FinTech</option>
        </select>

        <label htmlFor="tagline"><strong>One-Line Tagline *</strong></label>
        <input id="tagline" name="tagline" required value={formData.tagline} onChange={handleChange} placeholder="Short summary of what the project does" style={inputStyle} />

        <label htmlFor="source_url"><strong>GitHub / Devfolio Source URL *</strong></label>
        <input id="source_url" name="source_url" type="url" required value={formData.source_url} onChange={handleChange} placeholder="https://github.com/your-team/repo" style={inputStyle} />

        <label htmlFor="tech_stack"><strong>Tech Stack (comma-separated)</strong></label>
        <input id="tech_stack" name="tech_stack" value={formData.tech_stack} onChange={handleChange} placeholder="React, Supabase, Python" style={inputStyle} />

        <label htmlFor="what_it_built"><strong>What It Built *</strong></label>
        <textarea id="what_it_built" name="what_it_built" required rows="3" value={formData.what_it_built} onChange={handleChange} placeholder="Core features that actually work..." style={inputStyle} />

        <label htmlFor="what_it_missed"><strong>What It Missed / Known Gaps (Leave blank if unknown)</strong></label>
        <textarea id="what_it_missed" name="what_it_missed" rows="3" value={formData.what_it_missed} onChange={handleChange} placeholder="What struggled, failed, or wasn't finished in 24 hours?" style={inputStyle} />

        <label htmlFor="scalability_notes"><strong>Scalability Notes</strong></label>
        <textarea id="scalability_notes" name="scalability_notes" rows="2" value={formData.scalability_notes} onChange={handleChange} placeholder="API limits, hardware costs, or deployment bottlenecks..." style={inputStyle} />

        <button
          type="submit"
          disabled={submitting}
          style={{
            padding: '0.75rem 1.5rem',
            backgroundColor: '#2563eb',
            color: '#ffffff',
            fontSize: '1rem',
            fontWeight: 'bold',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer'
          }}
        >
          {submitting ? 'Submitting...' : 'Submit Project'}
        </button>
      </form>
    </div>
  );
}