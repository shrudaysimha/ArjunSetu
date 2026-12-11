import { Link } from 'react-router-dom';

export default function ComparisonTable({ projects }) {
  const renderValue = (text) => {
    if (!text || text.trim() === '') {
      return <span style={{ color: '#64748b', fontStyle: 'italic' }}>Not stated</span>;
    }
    return text;
  };

  return (
    <div style={{ overflowX: 'auto', marginTop: '1rem' }}>
      <table border="1" cellPadding="10" style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', backgroundColor: '#ffffff', color: '#0f172a' }}>
        <thead style={{ backgroundColor: '#1e293b', color: '#ffffff' }}>
          <tr>
            <th>Project</th>
            <th>Theme</th>
            <th>What It Built</th>
            <th>What It Missed (Gap)</th>
            <th>Scalability Notes</th>
            <th>Source</th>
          </tr>
        </thead>
        <tbody>
          {projects.map((proj) => (
            <tr key={proj.id}>
              <td>
                <Link
                  to={`/project/${proj.id}`}
                  state={{ project: proj }}
                  style={{ fontWeight: 'bold', color: '#2563eb' }}
                >
                  {proj.title}
                </Link>
                <div style={{ fontSize: '0.85rem', color: '#475569' }}>{proj.tagline}</div>
              </td>
              <td>{renderValue(proj.theme)}</td>
              <td>{renderValue(proj.what_it_built)}</td>
              <td style={{ backgroundColor: '#fffbeb' }}>{renderValue(proj.what_it_missed)}</td>
              <td>{renderValue(proj.scalability_notes)}</td>
              <td>
                {proj.source_url ? (
                  <a href={proj.source_url} target="_blank" rel="noreferrer" style={{ color: '#2563eb' }}>
                    View Repo ↗
                  </a>
                ) : (
                  <span style={{ color: '#64748b', fontStyle: 'italic' }}>Not stated</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}