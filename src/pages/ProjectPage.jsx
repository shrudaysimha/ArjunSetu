import { useState, useEffect } from 'react';
import { useParams, useLocation, Link } from 'react-router-dom';
import sampleProjects from '../data/sample-project.json';
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';

export default function ProjectPage() {
  const { id } = useParams();
  const location = useLocation();
  const [project, setProject] = useState(location.state?.project || null);
  const [loading, setLoading] = useState(!location.state?.project);

  useEffect(() => {
    if (project) return;

    const loadProject = async () => {
      setLoading(true);
      if (isSupabaseConfigured && supabase) {
        const { data } = await supabase.from('projects').select('*').eq('id', id).single();
        if (data) setProject(data);
      } else {
        const found = sampleProjects.find((p) => p.id === id);
        setProject(found || null);
      }
      setLoading(false);
    };

    loadProject();
  }, [id, project]);

  if (loading) {
    return <div style={{ maxWidth: '800px', margin: '2rem auto', padding: '1rem' }}>Loading project details...</div>;
  }

  if (!project) {
    return (
      <div style={{ maxWidth: '800px', margin: '2rem auto', padding: '1rem' }}>
        <h2>Project Not Found</h2>
        <p>We couldn't find a project matching ID "{id}".</p>
        <Link to="/">← Back to Search</Link>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '800px', margin: '2rem auto', padding: '1.5rem', border: '1px solid #cbd5e1', borderRadius: '8px', backgroundColor: '#ffffff', color: '#0f172a' }}>
      <Link to="/">← Back to Comparison</Link>
      <h1 style={{ marginBottom: '0.25rem' }}>{project.title}</h1>
      <p style={{ color: '#475569', marginTop: 0 }}>{project.tagline || 'Not stated'}</p>

      <p><strong>Theme:</strong> {project.theme || 'Not stated'}</p>
      <p><strong>Tech Stack:</strong> {project.tech_stack?.length ? project.tech_stack.join(', ') : 'Not stated'}</p>
      <p><strong>What It Built:</strong> {project.what_it_built || 'Not stated'}</p>
      <p><strong>What It Missed (Gap):</strong> {project.what_it_missed || 'Not stated'}</p>
      <p><strong>Scalability Notes:</strong> {project.scalability_notes || 'Not stated'}</p>

      {project.source_url && (
        <a href={project.source_url} target="_blank" rel="noreferrer" style={{ display: 'inline-block', marginTop: '1rem', fontWeight: 'bold', color: '#2563eb' }}>
          Open Original Project Source ↗
        </a>
      )}
    </div>
  );
}