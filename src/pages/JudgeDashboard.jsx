import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import sampleProjects from '../data/sample-project.json';
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';

export default function JudgeDashboard({ user }) {
  const [selectedProjectId, setSelectedProjectId] = useState(sampleProjects[0]?.id || '');
  const [originality, setOriginality] = useState(8);
  const [gapCoverage, setGapCoverage] = useState(8);
  const [execution, setExecution] = useState(7);
  const [feedback, setFeedback] = useState('');
  const [submittedScores, setSubmittedScores] = useState([]);
  const [message, setMessage] = useState(null);

  // Role check matching Member 2's RBAC rules
  if (!user || (user.role !== 'judge' && user.role !== 'organiser')) {
    return (
      <div style={{ maxWidth: '600px', margin: '2.5rem auto', padding: '1.5rem', backgroundColor: '#ffffff', borderRadius: '8px', border: '1px solid #cbd5e1', textAlign: 'center' }}>
        <h2>Judge Access Required</h2>
        <p style={{ color: '#475569' }}>
          Only verified <strong>Judges</strong> or <strong>Organisers</strong> can view analytics and score projects.
        </p>
        <Link
          to="/login"
          style={{ display: 'inline-block', marginTop: '0.5rem', padding: '0.6rem 1.2rem', backgroundColor: '#2563eb', color: '#fff', textDecoration: 'none', borderRadius: '6px', fontWeight: 'bold' }}
        >
          Go to Login (Click "Login as Judge")
        </Link>
      </div>
    );
  }

  // Build chart data grouped by Theme for Recharts
  const themeMap = {};
  sampleProjects.forEach((p) => {
    const t = p.theme || 'Other';
    if (!themeMap[t]) {
      themeMap[t] = { theme: t, totalProjects: 0, documentedGaps: 0 };
    }
    themeMap[t].totalProjects += 1;
    if (p.what_it_missed && p.what_it_missed.trim() !== '') {
      themeMap[t].documentedGaps += 1;
    }
  });
  const chartData = Object.values(themeMap);

  const handleScoreSubmit = async (e) => {
    e.preventDefault();
    setMessage(null);

    const projectObj = sampleProjects.find((p) => p.id === selectedProjectId);
    const totalScore = Number(originality) + Number(gapCoverage) + Number(execution);

    try {
      if (isSupabaseConfigured && supabase) {
        const { error } = await supabase.functions.invoke('score', {
          body: {
            project_id: selectedProjectId,
            originality: Number(originality),
            gap_coverage: Number(gapCoverage),
            execution: Number(execution),
            feedback,
          },
        });
        if (error) throw error;
      }

      setSubmittedScores([
        {
          id: Date.now(),
          projectTitle: projectObj?.title || selectedProjectId,
          totalScore,
          feedback,
        },
        ...submittedScores,
      ]);
      setFeedback('');
      setMessage(`Score saved for ${projectObj?.title || 'project'} (${totalScore}/30)!`);
    } catch (err) {
      setMessage(`Error saving score: ${err.message}`);
    }
  };

  return (
    <div style={{ maxWidth: '1050px', margin: '1.5rem auto', padding: '1.5rem' }}>
      <h1>Judge Dashboard & Gap Analytics</h1>
      <p style={{ color: '#475569' }}>
        Review theme saturation, see how many teams documented real gaps, and score submissions.
      </p>

      {/* Recharts Graph Card */}
      <div style={{ backgroundColor: '#ffffff', padding: '1.25rem', borderRadius: '8px', border: '1px solid #cbd5e1', marginBottom: '1.5rem' }}>
        <h3 style={{ marginTop: 0 }}>Projects vs. Documented Gaps by Theme</h3>
        <div style={{ width: '100%', height: 260 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="theme" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="totalProjects" name="Total Projects" fill="#2563eb" />
              <Bar dataKey="documentedGaps" name="Gaps Documented" fill="#f59e0b" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Scoring Form Card */}
      <div style={{ backgroundColor: '#ffffff', padding: '1.25rem', borderRadius: '8px', border: '1px solid #cbd5e1' }}>
        <h3 style={{ marginTop: 0 }}>Evaluate a Project</h3>

        {message && (
          <div style={{ padding: '0.75rem', backgroundColor: '#dcfce7', color: '#166534', borderRadius: '6px', marginBottom: '1rem' }}>
            {message}
          </div>
        )}

        <form onSubmit={handleScoreSubmit}>
          <label htmlFor="projectSelect"><strong>Select Project</strong></label>
          <select
            id="projectSelect"
            value={selectedProjectId}
            onChange={(e) => setSelectedProjectId(e.target.value)}
            style={{ width: '100%', padding: '0.6rem', marginTop: '0.3rem', marginBottom: '1rem' }}
          >
            {sampleProjects.map((p) => (
              <option key={p.id} value={p.id}>{p.title} ({p.theme})</option>
            ))}
          </select>

          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
            <div style={{ flex: 1, minWidth: '150px' }}>
              <label htmlFor="originality"><strong>Originality (1–10)</strong></label>
              <input id="originality" type="number" min="1" max="10" value={originality} onChange={(e) => setOriginality(e.target.value)} style={{ width: '100%', padding: '0.5rem', marginTop: '0.3rem', boxSizing: 'border-box' }} />
            </div>
            <div style={{ flex: 1, minWidth: '150px' }}>
              <label htmlFor="gapCoverage"><strong>Gap Coverage (1–10)</strong></label>
              <input id="gapCoverage" type="number" min="1" max="10" value={gapCoverage} onChange={(e) => setGapCoverage(e.target.value)} style={{ width: '100%', padding: '0.5rem', marginTop: '0.3rem', boxSizing: 'border-box' }} />
            </div>
            <div style={{ flex: 1, minWidth: '150px' }}>
              <label htmlFor="execution"><strong>Execution (1–10)</strong></label>
              <input id="execution" type="number" min="1" max="10" value={execution} onChange={(e) => setExecution(e.target.value)} style={{ width: '100%', padding: '0.5rem', marginTop: '0.3rem', boxSizing: 'border-box' }} />
            </div>
          </div>

          <label htmlFor="feedback"><strong>Judge Remarks</strong></label>
          <textarea
            id="feedback"
            rows="2"
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            placeholder="Notes on how well this build solved prior gaps..."
            style={{ width: '100%', padding: '0.6rem', marginTop: '0.3rem', marginBottom: '1rem', boxSizing: 'border-box' }}
          />

          <button
            type="submit"
            style={{ padding: '0.7rem 1.4rem', backgroundColor: '#16a34a', color: '#ffffff', fontWeight: 'bold', border: 'none', borderRadius: '6px', cursor: 'pointer' }}
          >
            Submit Score
          </button>
        </form>

        {submittedScores.length > 0 && (
          <div style={{ marginTop: '1.5rem' }}>
            <h4>Recent Scores Recorded</h4>
            <ul>
              {submittedScores.map((s) => (
                <li key={s.id}>
                  <strong>{s.projectTitle}:</strong> {s.totalScore}/30 {s.feedback ? `— "${s.feedback}"` : ''}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}