import { useState, useEffect } from 'react';
import sampleProjects from '../data/sample-project.json';
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';
import ComparisonTable from '../components/ComparisonTable';
import GapPanel from '../components/GapPanel';

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const [selectedTheme, setSelectedTheme] = useState('All');
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchProjects = async (searchQuery = query, themeFilter = selectedTheme) => {
    setLoading(true);
    setError(null);

    try {
      // 1. Live Backend Mode (runs once Member 2's URL & Anon Key are in .env)
      if (isSupabaseConfigured && supabase) {
        const { data, error: fnError } = await supabase.functions.invoke('search', {
          body: {
            query: searchQuery,
            theme: themeFilter === 'All' ? null : themeFilter,
          },
        });

        if (fnError) throw fnError;
        setProjects(Array.isArray(data) ? data : data?.projects || []);
        return;
      }

      // 2. Demo Fallback Mode (runs while waiting for Member 2's keys)
      const searchLower = searchQuery.toLowerCase();
      const filtered = sampleProjects.filter((proj) => {
        const matchesTheme = themeFilter === 'All' || proj.theme === themeFilter;
        const matchesText =
          proj.title.toLowerCase().includes(searchLower) ||
          (proj.tagline && proj.tagline.toLowerCase().includes(searchLower)) ||
          (proj.what_it_built && proj.what_it_built.toLowerCase().includes(searchLower)) ||
          (proj.what_it_missed && proj.what_it_missed.toLowerCase().includes(searchLower));
        return matchesTheme && matchesText;
      });

      setProjects(filtered);
    } catch (err) {
      console.error('Search error:', err);
      setError(err.message || 'Failed to search projects. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Run initial search when page loads or theme dropdown changes
  useEffect(() => {
    fetchProjects(query, selectedTheme);
  }, [selectedTheme]);

  const handleFormSubmit = (e) => {
    e.preventDefault();
    fetchProjects(query, selectedTheme);
  };

  const themes = ['All', 'Sustainability', 'Healthcare', 'Smart Agriculture', 'EdTech & Campus'];

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}>
        <h1 style={{ marginBottom: '0.25rem' }}>Arjun Setu — Hackathon Idea & Gap Explorer</h1>
        <span style={{
          fontSize: '0.8rem',
          padding: '0.25rem 0.6rem',
          borderRadius: '999px',
          backgroundColor: isSupabaseConfigured ? '#dcfce7' : '#fef3c7',
          color: isSupabaseConfigured ? '#166534' : '#92400e',
          fontWeight: 'bold'
        }}>
          {isSupabaseConfigured ? '● Live Backend Connected' : '● Demo Mode (Sample JSON)'}
        </span>
      </div>

      <p>Search past hackathon builds to see what already exists and what problems are still unsolved.</p>

      <form onSubmit={handleFormSubmit} style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
        <input
          type="text"
          placeholder="Search ideas, tech, or missing features (e.g., offline, elderly, drone)..."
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
          style={{ padding: '0.6rem 1.2rem', fontSize: '1rem', backgroundColor: '#2563eb', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
        >
          Search
        </button>
      </form>

      {loading && <p>Searching past hackathon projects...</p>}

      {error && (
        <div style={{ padding: '1rem', backgroundColor: '#fee2e2', color: '#991b1b', borderRadius: '6px' }}>
          <strong>Error:</strong> {error}
        </div>
      )}

      {!loading && !error && projects.length === 0 && (
        <div style={{ padding: '1.5rem', border: '1px dashed #94a3b8', borderRadius: '6px', textAlign: 'center' }}>
          <strong>No matching projects found.</strong>
          <p>Your idea might be completely new—or try clearing your search filters.</p>
        </div>
      )}

      {!loading && !error && projects.length > 0 && (
        <>
          <GapPanel projects={projects} />
          <ComparisonTable projects={projects} />
        </>
      )}
    </div>
  );
}