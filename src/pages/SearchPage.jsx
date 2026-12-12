import { useState } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';
import ComparisonTable from '../components/ComparisonTable';
import GapPanel from '../components/GapPanel';

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const [selectedTheme, setSelectedTheme] = useState('All');
  const [projects, setProjects] = useState([]);
  const [gapAnalysis, setGapAnalysis] = useState(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchProjects = async (searchQuery = query, themeFilter = selectedTheme) => {
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      setProjects([]);
      setGapAnalysis(null);
      setError(null);
      setHasSearched(false);
      return;
    }

    setLoading(true);
    setError(null);
    setHasSearched(true);

    try {
      if (!isSupabaseConfigured || !supabase) {
        throw new Error('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.');
      }

      const { data, error: fnError } = await supabase.functions.invoke('search-projects', {
        body: {
          query: trimmed,
          theme: themeFilter === 'All' ? null : themeFilter,
        },
      });

      if (fnError) throw fnError;
      if (data?.error) throw new Error(data.error);

      setProjects(Array.isArray(data) ? data : data?.projects || []);
      setGapAnalysis(data?.gap_analysis || null);
    } catch (err) {
      console.error('Search error:', err);
      setProjects([]);
      setGapAnalysis(null);
      setError(err.message || 'Failed to search GitHub projects. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    fetchProjects(query, selectedTheme);
  };

  const handleQuickSearch = (term) => {
    setQuery(term);
    fetchProjects(term, selectedTheme);
  };

  const themes = ['All', 'Healthcare', 'Student & Open-Source Projects', 'Sustainability', 'EdTech'];

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}>
        <h1 style={{ marginBottom: '0.25rem' }}>Arjun Setu — Hackathon Idea &amp; Gap Explorer</h1>
        <span style={{
          fontSize: '0.8rem',
          padding: '0.25rem 0.6rem',
          borderRadius: '999px',
          backgroundColor: isSupabaseConfigured ? '#dcfce7' : '#fee2e2',
          color: isSupabaseConfigured ? '#166534' : '#991b1b',
          fontWeight: 'bold'
        }}>
          {isSupabaseConfigured ? '● Live GitHub + AI Backend' : '● Backend Not Configured'}
        </span>
      </div>

      <p>Search live GitHub repositories to see what already exists, inspect README evidence, and uncover missing features.</p>

      <form onSubmit={handleFormSubmit} style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
        <input
          type="text"
          placeholder="Search any topic on GitHub (e.g., medicine reminder, water quality, attendance tracker)..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          style={{ flex: 1, minWidth: '250px', padding: '0.6rem', fontSize: '1rem' }}
        />
        <select
          value={selectedTheme}
          onChange={(e) => setSelectedTheme(e.target.value)}
          style={{ padding: '0.6rem', fontSize: '1rem' }}
        >
          {themes.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
        <button
          type="submit"
          disabled={loading}
          style={{ padding: '0.6rem 1.2rem', fontSize: '1rem', backgroundColor: '#2563eb', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
        >
          {loading ? 'Searching...' : 'Search'}
        </button>
      </form>

      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1.25rem', fontSize: '0.85rem', alignItems: 'center' }}>
        <span style={{ color: '#64748b' }}>Try:</span>
        {['medicine reminder', 'water quality monitor', 'study planner'].map((term) => (
          <button
            key={term}
            type="button"
            onClick={() => handleQuickSearch(term)}
            style={{
              padding: '0.25rem 0.65rem',
              borderRadius: '999px',
              border: '1px solid #cbd5e1',
              backgroundColor: '#f8fafc',
              color: '#0f172a',
              cursor: 'pointer'
            }}
          >
            {term}
          </button>
        ))}
      </div>

      {loading && <p>Searching GitHub repositories &amp; analyzing READMEs...</p>}

      {error && (
        <div style={{ padding: '1rem', backgroundColor: '#fee2e2', color: '#991b1b', borderRadius: '6px' }}>
          <strong>Error:</strong> {error}
        </div>
      )}

      {!loading && !error && !hasSearched && (
        <div style={{ padding: '1.5rem', border: '1px dashed #cbd5e1', borderRadius: '6px', textAlign: 'center', color: '#475569' }}>
          Enter a search query above to fetch live repositories from GitHub and analyze capability gaps.
        </div>
      )}

      {!loading && !error && hasSearched && projects.length === 0 && (
        <div style={{ padding: '1.5rem', border: '1px dashed #94a3b8', borderRadius: '6px', textAlign: 'center' }}>
          <strong>No matching GitHub repositories found.</strong>
          <p>Try a different keyword or broaden your search.</p>
        </div>
      )}

      {!loading && !error && projects.length > 0 && (
        <>
          <GapPanel projects={projects} gapAnalysis={gapAnalysis} />
          <ComparisonTable projects={projects} gapAnalysis={gapAnalysis} />
        </>
      )}
    </div>
  );
}
