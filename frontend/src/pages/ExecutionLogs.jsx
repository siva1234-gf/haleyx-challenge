import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api/api';
import Badge from '../components/Badge';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';

/* ═══════════════════════════════════════════════════════════════
   Execution List
════════════════════════════════════════════════════════════════= */
function LogList() {
  const navigate = useNavigate();
  const [executions, setExecutions] = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState('');
  const [status,     setStatus]     = useState('');

  const ALL_STATUSES = ['', 'pending', 'running', 'completed', 'failed'];

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page: 1, limit: 20 };
      if (status) params.status = status;
      const res = await api.getExecutions(params);
      setExecutions(res.data || []);
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }, [status]);

  useEffect(() => { load(); }, [load]);

  const counts = {
    total: executions.length,
    completed: executions.filter(e => e.status === 'completed').length,
    failed:    executions.filter(e => e.status === 'failed').length,
    running:   executions.filter(e => e.status === 'running').length,
  };

  return (
    <>
      {/* Header */}
      <div className="ph">
        <div className="ph-left">
          <h1>Execution Logs</h1>
          <p>Full audit trail of every workflow run</p>
        </div>
        <div className="ph-right">
          <button className="btn btn-secondary" onClick={load}>⟳ Refresh</button>
          <Link to="/" className="btn btn-primary">⚙ Workflows</Link>
        </div>
      </div>

      {/* Stats */}
      <div className="stats">
        {[
          { label: 'Total Runs',  value: counts.total,     color: 'var(--text)' },
          { label: 'Completed',   value: counts.completed, color: 'var(--success)' },
          { label: 'Failed',      value: counts.failed,    color: 'var(--danger)' },
          { label: 'Running',     value: counts.running,   color: 'var(--accent)' },
        ].map(({ label, value, color }) => (
          <div key={label} className="stat-card">
            <div className="stat-label">{label}</div>
            <div className="stat-value" style={{ color }}>{value}</div>
          </div>
        ))}
      </div>

      {/* Status filter */}
      <div className="flex gap-2 mb-4" style={{ marginBottom: 16 }}>
        {ALL_STATUSES.map(s => (
          <button
            key={s || 'all'}
            className={`btn btn-sm ${status === s ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setStatus(s)}
          >
            {s || 'All'}
          </button>
        ))}
      </div>

      {error && <div className="alert a-error">⚠ {error}</div>}

      {/* Table */}
      {loading ? <Loader text="Loading executions…" /> : (
        executions.length === 0 ? (
          <EmptyState
            icon="📋"
            title="No executions yet"
            description="Run a workflow to see logs here"
            action={<Link to="/" className="btn btn-primary">Go to Workflows</Link>}
          />
        ) : (
          <div className="tbl-wrap">
            <table>
              <thead>
                <tr>
                  <th>Execution ID</th>
                  <th>Workflow</th>
                  <th>Status</th>
                  <th>Current Step</th>
                  <th>Started</th>
                  <th>Duration</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {executions.map(ex => {
                  const dur = ex.ended_at
                    ? `${((new Date(ex.ended_at) - new Date(ex.started_at)) / 1000).toFixed(1)}s`
                    : ex.status === 'running' ? '…' : '—';
                  return (
                    <tr key={ex._id} style={{ cursor: 'pointer' }}
                        onClick={() => navigate(`/executions/${ex._id}`)}>
                      <td className="td-mono">{ex._id.slice(-12)}</td>
                      <td className="bold">{ex.workflow_id?.name ?? '—'}</td>
                      <td><Badge value={ex.status} /></td>
                      <td className="td-dim">{ex.current_step_id?.name ?? '—'}</td>
                      <td className="td-dim">
                        {ex.started_at ? new Date(ex.started_at).toLocaleString() : '—'}
                      </td>
                      <td className="td-dim">{dur}</td>
                      <td onClick={e => e.stopPropagation()}>
                        <button className="btn btn-ghost btn-sm"
                          onClick={() => navigate(`/executions/${ex._id}`)}>
                          Detail →
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )
      )}
    </>
  );
}

/* ═══════════════════════════════════════════════════════════════
   Execution Detail — step timeline + runtime data
════════════════════════════════════════════════════════════════= */
function LogDetail({ id }) {
  const navigate = useNavigate();
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState('');

  useEffect(() => {
    api.getExecution(id)
      .then(r => setData(r.data))
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Loader text="Loading execution detail…" />;
  if (error)   return <div className="alert a-error">⚠ {error}</div>;

  const { execution, logs } = data;
  const dur = execution.ended_at
    ? `${((new Date(execution.ended_at) - new Date(execution.started_at)) / 1000).toFixed(2)}s`
    : '—';

  return (
    <>
      {/* Header */}
      <div className="ph">
        <div className="ph-left">
          <button className="btn btn-ghost btn-sm" onClick={() => navigate('/executions')}
            style={{ marginBottom: 8, padding: '4px 10px' }}>← All Executions</button>
          <h1>Execution Detail</h1>
          <p>
            <strong>{execution.workflow_id?.name}</strong>&nbsp;·&nbsp;
            <Badge value={execution.status} />
          </p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 20, alignItems: 'start' }}>

        {/* ── Step timeline ────────────────────────────────── */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">Step Timeline</div>
            <span className="panel-count">{logs.length} step{logs.length !== 1 ? 's' : ''}</span>
          </div>
          <div className="card-pad">
            {logs.length === 0 ? (
              <EmptyState icon="📋" title="No log entries" description="No steps were recorded." />
            ) : (
              <div className="timeline">
                {logs.map(log => (
                  <div key={log._id} className="tl-item">
                    <div className={`tl-dot ${log.status}`}>
                      {log.status === 'success' ? '✓' : log.status === 'failed' ? '✕' : '—'}
                    </div>
                    <div className="tl-content">
                      <div className="flex items-center gap-2">
                        <span className="tl-name">{log.step_name}</span>
                        <Badge value={log.status} />
                      </div>
                      {log.next_step && (
                        <div className="tl-next">
                          → Next: <strong style={{ color: 'var(--success)' }}>{log.next_step}</strong>
                        </div>
                      )}
                      {!log.next_step && log.status === 'success' && (
                        <div className="tl-next" style={{ color: 'var(--text-3)' }}>→ Workflow ended</div>
                      )}
                      <div className="tl-time">{new Date(log.createdAt).toLocaleTimeString()}</div>

                      {/* Evaluated rules */}
                      {log.evaluated_rules?.length > 0 && (
                        <div className="tl-rules">
                          {log.evaluated_rules.map((r, i) => (
                            <div key={i} className="tl-rule">
                              <span className={`match-dot ${r.matched ? 'md-ok' : 'md-no'}`} />
                              <span style={{ flex: 1, color: r.matched ? 'var(--accent)' : 'var(--text-3)' }}>
                                {r.condition}
                              </span>
                              <span style={{
                                fontSize: '.68rem', fontWeight: 800,
                                color: r.matched ? 'var(--success)' : 'var(--text-3)',
                              }}>
                                {r.matched ? 'MATCH' : 'skip'}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ── Info sidebar ─────────────────────────────────── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Execution info */}
          <div className="card">
            <div className="card-header"><div className="card-title">Execution Info</div></div>
            <div className="card-pad">
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <tbody>
                  {[
                    ['Workflow', execution.workflow_id?.name ?? '—'],
                    ['Status',   <Badge key="s" value={execution.status} />],
                    ['Started',  execution.started_at ? new Date(execution.started_at).toLocaleString() : '—'],
                    ['Ended',    execution.ended_at   ? new Date(execution.ended_at).toLocaleString()   : '—'],
                    ['Duration', dur],
                  ].map(([k, v]) => (
                    <tr key={k} style={{ borderBottom: '1px solid var(--border)' }}>
                      <td style={{ padding: '9px 0', fontSize: '.76rem', color: 'var(--text-3)', fontWeight: 700, paddingRight: 12, whiteSpace: 'nowrap' }}>{k}</td>
                      <td style={{ padding: '9px 0', fontSize: '.83rem', color: 'var(--text)', textAlign: 'right' }}>{v}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Runtime data */}
          <div className="card">
            <div className="card-header"><div className="card-title">Runtime Data</div></div>
            <div className="card-pad">
              <div className="preview-box">{JSON.stringify(execution.data, null, 2)}</div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

/* ═══════════════════════════════════════════════════════════════
   Entry — renders list or detail based on :id param
════════════════════════════════════════════════════════════════= */
export default function ExecutionLogs() {
  const { id } = useParams();
  return id ? <LogDetail id={id} /> : <LogList />;
}
