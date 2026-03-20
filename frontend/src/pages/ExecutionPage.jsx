import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/api';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import Badge from '../components/Badge';

export default function ExecutionPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [workflows, setWorkflows] = useState([]);
  const [workflow, setWorkflow] = useState(null);
  const [loading, setLoading] = useState(true);
  const [inputData, setInputData] = useState('{\n  "amount": 250,\n  "priority": "High"\n}');
  const [executing, setExecuting] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        if (id) {
          const res = await api.getWorkflow(id);
          setWorkflow(res.data);
        } else {
          const res = await api.getWorkflows();
          setWorkflows(res.data.filter(w => w.is_active) || []);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const handleRun = async (e) => {
    e.preventDefault();
    setExecuting(true);
    try {
      const data = JSON.parse(inputData);
      const res = await api.executeWorkflow(id, data);
      navigate(`/executions/${res.data._id}`);
    } catch (e) {
      alert("Invalid JSON data or Execution Error: " + e.message);
    } finally {
      setExecuting(false);
    }
  };

  if (loading) return <Loader text="Loading..." />;

  if (!id) {
    return (
      <>
        <div className="ph">
          <h1>Select Workflow to Execute</h1>
        </div>
        <div className="stats" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
          {workflows.map(wf => (
            <div key={wf._id} className="stat-card" style={{ cursor: 'pointer' }} onClick={() => navigate(`/execute/${wf._id}`)}>
              <div className="stat-label">System</div>
              <div className="stat-value" style={{ fontSize: '1.2rem' }}>{wf.name}</div>
              <div className="stat-sub">Click to Start →</div>
            </div>
          ))}
          {workflows.length === 0 && <EmptyState icon="▶️" title="No Active Workflows" description="Activate a workflow in the list to run it." />}
        </div>
      </>
    );
  }

  return (
    <>
      <div className="ph">
        <div className="ph-left">
          <button className="btn btn-ghost btn-sm" onClick={() => navigate('/execute')}>← Back</button>
          <h1>Running: {workflow?.name}</h1>
        </div>
      </div>

      <div className="card" style={{ maxWidth: '600px' }}>
        <div className="card-header"><div className="card-title">Runtime Payload (JSON)</div></div>
        <div className="card-pad">
          <form className="form" onSubmit={handleRun}>
            <div className="fg">
              <label className="label">Input Data</label>
              <textarea 
                className="ta" 
                rows="6" 
                value={inputData} 
                onChange={e => setInputData(e.target.value)}
                style={{ fontFamily: 'monospace' }}
              />
            </div>
            <button type="submit" className="btn btn-success btn-lg" disabled={executing}>
              {executing ? 'Executing...' : '▶ Start Workflow'}
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
