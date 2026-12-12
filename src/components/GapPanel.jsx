export default function GapPanel({ projects, gapAnalysis }) {
  const systemicGaps = gapAnalysis?.systemicGaps || [];
  const documentedGaps = projects.filter((p) => p.what_it_missed && p.what_it_missed.trim() !== '');

  return (
    <div style={{ marginTop: '1.5rem', padding: '1rem', border: '2px solid #f59e0b', borderRadius: '8px', backgroundColor: '#fffbeb', color: '#0f172a' }}>
      <h3 style={{ marginTop: 0 }}>
        Opportunity &amp; Gap Summary ({projects.length} live GitHub repositories)
      </h3>

      {systemicGaps.length > 0 && (
        <div style={{ marginBottom: '0.75rem' }}>
          <strong>Uncovered Systemic Gaps (0 checked across matched repos):</strong>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.4rem' }}>
            {systemicGaps.map((gap) => (
              <span
                key={gap}
                style={{
                  padding: '0.2rem 0.6rem',
                  borderRadius: '999px',
                  backgroundColor: '#fef3c7',
                  border: '1px solid #f59e0b',
                  color: '#92400e',
                  fontSize: '0.85rem',
                  fontWeight: '600',
                }}
              >
                {gap}
              </span>
            ))}
          </div>
        </div>
      )}

      {documentedGaps.length > 0 ? (
        <ul style={{ marginBottom: 0 }}>
          {documentedGaps.map((p) => (
            <li key={p.id} style={{ marginBottom: '0.4rem' }}>
              <strong>{p.title}:</strong> {p.what_it_missed}
            </li>
          ))}
        </ul>
      ) : (
        <p style={{ marginBottom: 0, color: '#475569' }}>
          Inspect the capability matrix below for per-project README evidence and missing features.
        </p>
      )}
    </div>
  );
}
