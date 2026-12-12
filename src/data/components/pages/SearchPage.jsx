import { useState, useEffect } from 'react';
import sampleProjects from '../data/sample-project.json';
import ComparisonTable from '../components/ComparisonTable';
import GapPanel from '../components/GapPanel';

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const [selectedTheme, setSelectedTheme] = useState('All');
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    try {
      setLoading(true);
      const timer = setTimeout(() => {
        setProjects(sampleProjects);
        setLoading(false);
      }, 300);
      return () => clearTimeout(timer);
    } catch (err) {
      setError('Failed to load project data. Please refresh and try again.');
      setLoading(false);
    }
  }, []);

  const themes = ['All', ...new Set(sampleProjects.map((p) => p.theme).filter(Boolean))];

  const filteredProjects = projects.filter((proj) => {
    const matchesTheme = selectedTheme === 'All' || proj.theme === selectedTheme;
    const searchLower = query.toLowerCase();
    const matchesText =
      proj.title.toLowerCase().includes(searchLower) ||
      proj.tagline.toLowerCase().includes(searchLower) ||
      (proj.what_it_built && proj.what_it_built.toLowerCase().includes(searchLower)) ||
      (proj.what_it_missed && proj.what_it_missed.toLowerCase().includes(searchLower));
    return matchesTheme && matchesText;
  });

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '1.5rem' }}>
      <h1>Arjun Setu — Hackathon Idea & Gap Explorer</h1>
      <p>Search past hackathon builds to see what already exists and what problems are still unsolved.</p>

      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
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
      </div>

      {loading && <p>Loading past hackathon projects...</p>}

      {error && (
        <div style={{ padding: '1rem', backgroundColor: '#fee2e2', color: '#991b1b', borderRadius: '6px' }}>
          {error}
        </div>
      )}

      {!loading && !error && filteredProjects.length === 0 && (
        <div style={{ padding: '1.5rem', border: '1px dashed #94a3b8', borderRadius: '6px', textAlign: 'center' }}>
          <strong>No matching projects found.</strong>
          <p>Your idea might be completely new—or try clearing your search filters.</p>
        </div>
      )}

      {!loading && !error && filteredProjects.length > 0 && (
        <>
          <GapPanel projects={filteredProjects} />
          <ComparisonTable projects={filteredProjects} />
        </>
      )}
    </div>
  );
}