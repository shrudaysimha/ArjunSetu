export default function GapPanel({ projects }) {
  const documentedGaps = projects.filter((p) => p.what_it_missed && p.what_it_missed.trim() !== '');
  const missingInfoCount = projects.length - documentedGaps.length;

  return (
    <div style={{ marginTop: '1.5rem', padding: '1rem', border: '2px solid #f59e0b', borderRadius: '8px', backgroundColor: '#fef3c7', color: '#0f172a' }}>
      <h3 style={{ marginTop: 0 }}>Opportunity & Gap Summary ({projects.length} similar projects found)</h3>
      {documentedGaps.length > 0 ? (
        <ul>
          {documentedGaps.map((p) => (
            <li key={p.id} style={{ marginBottom: '0.5rem' }}>
              <strong>{p.title}:</strong> {p.what_it_missed}
            </li>
          ))}
        </ul>
      ) : (
        <p>None of the matching projects documented their limitations—check their source repos directly.</p>
      )}
      {missingInfoCount > 0 && (
        <p style={{ fontSize: '0.9rem', color: '#92400e', marginBottom: 0 }}>
          Note: {missingInfoCount} project(s) had "Not stated" gaps.
        </p>
      )}
    </div>
  );
}