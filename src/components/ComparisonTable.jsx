import { Link } from 'react-router-dom';

function StatusBadge({ status, evidence }) {
  const styles = {
    checked: { bg: '#dcfce7', color: '#166534', label: '✓ Checked' },
    unchecked: { bg: '#fee2e2', color: '#991b1b', label: '✕ Unchecked' },
    not_stated: { bg: '#f1f5f9', color: '#475569', label: '— Not stated' },
  };
  const cfg = styles[status] || styles.not_stated;

  return (
    <span
      title={evidence || 'No explicit documentation available.'}
      style={{
        display: 'inline-block',
        padding: '0.2rem 0.55rem',
        borderRadius: '999px',
        backgroundColor: cfg.bg,
        color: cfg.color,
        fontSize: '0.8rem',
        fontWeight: '600',
        cursor: 'help',
      }}
    >
      {cfg.label}
    </span>
  );
}

export default function ComparisonTable({ projects, gapAnalysis }) {
  const matrix = gapAnalysis?.matrix || [];

  const renderValue = (text) => {
    if (!text || String(text).trim() === '') {
      return <span style={{ color: '#64748b', fontStyle: 'italic' }}>Not stated</span>;
    }
    return text;
  };

  return (
    <div style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {matrix.length > 0 && (
        <div style={{ overflowX: 'auto' }}>
          <table border="1" cellPadding="10" style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', backgroundColor: '#ffffff', color: '#0f172a' }}>
            <thead style={{ backgroundColor: '#f1f5f9', color: '#0f172a' }}>
              <tr>
                <th>Checklist Requirement</th>
                {projects.map((proj) => (
                  <th key={proj.id}>
                    <div>{proj.title || proj.name}</div>
                    <div style={{ fontSize: '0.78rem', fontWeight: 'normal', color: '#475569' }}>
                      {proj.language || 'Repo'} · ★ {proj.stargazers_count ?? 0}{' '}
                      {(proj.html_url || proj.source_url) && (
                        <a href={proj.html_url || proj.source_url} target="_blank" rel="noreferrer" style={{ color: '#2563eb' }}>
                          GitHub ↗
                        </a>
                      )}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {matrix.map((row) => (
                <tr key={row.option_id}>
                  <td style={{ fontWeight: '600' }}>
                    {row.option_name}
                    {row.isSystemicGap && (
                      <span style={{ marginLeft: '0.4rem', fontSize: '0.7rem', padding: '0.1rem 0.35rem', borderRadius: '4px', backgroundColor: '#fef3c7', color: '#92400e' }}>
                        GAP
                      </span>
                    )}
                  </td>
                  {projects.map((proj) => {
                    const pid = String(proj.project_id || proj.id);
                    const cell = row.projectBreakdown?.[pid] || { status: 'not_stated', evidence: 'No explicit documentation available.' };
                    return (
                      <td key={pid}>
                        <StatusBadge status={cell.status} evidence={cell.evidence} />
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div style={{ overflowX: 'auto' }}>
        <table border="1" cellPadding="10" style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', backgroundColor: '#ffffff', color: '#0f172a' }}>
          <thead style={{ backgroundColor: '#1e293b', color: '#ffffff' }}>
            <tr>
              <th>Project</th>
              <th>Summary / What It Built</th>
              <th>Language &amp; Stars</th>
              <th>Reported Gaps</th>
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
                    {proj.title || proj.name}
                  </Link>
                  <div style={{ fontSize: '0.85rem', color: '#475569' }}>{proj.description || proj.tagline}</div>
                </td>
                <td>{renderValue(proj.what_it_built || proj.summary)}</td>
                <td>{renderValue(proj.scalability_notes || proj.language)}</td>
                <td style={{ backgroundColor: '#fffbeb' }}>{renderValue(proj.what_it_missed)}</td>
                <td>
                  {(proj.html_url || proj.source_url) ? (
                    <a href={proj.html_url || proj.source_url} target="_blank" rel="noreferrer" style={{ color: '#2563eb' }}>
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
    </div>
  );
}
