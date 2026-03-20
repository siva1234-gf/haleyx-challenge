import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/api';
import Badge from '../components/Badge';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';

export default function WorkflowEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [workflows, setWorkflows] = useState([]);
  const [workflow, setWorkflow] = useState(null);
  const [steps, setSteps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [type, setType] = useState('task');

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        if (id) {
          const [wfRes, stepsRes] = await Promise.all([
            api.getWorkflow(id),
            api.getSteps(id)
          ]);
          setWorkflow(wfRes.data);
          setSteps(stepsRes.data || []);
        } else {
          const res = await api.getWorkflows();
          setWorkflows(res.data || []);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const handleAddStep = async (e) => {
    e.preventDefault();
    try {
      const res = await api.addStep(id, {
        name,
        step_type: type,
        order: steps.length + 1,
        metadata: {}
      });
      setSteps([...steps, res.data]);
      setName('');
    } catch (e) {
      alert(e.message);
    }
  };

  const handleDeleteStep = async (stepId, e) => {
    if (e) e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this step?')) {
      try {
        await api.deleteStep(stepId);
        setSteps(steps.filter(s => s._id !== stepId));
      } catch (e) {
        alert(e.message);
      }
    }
  };

  if (loading) return <Loader text="Loading..." />;

  if (!id) {
    return (
      <>
        <div className="ph">
          <h1>Select Workflow to Edit</h1>
        </div>
        <div className="stats">
          {workflows.map(wf => (
            <div key={wf._id} className="stat-card" style={{ cursor: 'pointer' }} onClick={() => navigate(`/editor/${wf._id}`)}>
              <div className="stat-label">Workflow</div>
              <div className="stat-value" style={{ fontSize: '1.2rem' }}>{wf.name}</div>
              <div className="stat-sub">Manage Steps →</div>
            </div>
          ))}
          {workflows.length === 0 && <EmptyState icon="⚙️" title="No Workflows" description="Create a workflow first." />}
        </div>
      </>
    );
  }

  return (
    <>
      <div className="ph">
        <div className="ph-left">
          <button className="btn btn-ghost btn-sm" onClick={() => navigate('/editor')}>← Back</button>
          <h1>Editing Steps: {workflow?.name}</h1>
        </div>
      </div>

      <div className="exec-layout">
        <div className="card">
          <div className="card-header"><div className="card-title">Add New Step</div></div>
          <div className="card-pad">
            <form className="form" onSubmit={handleAddStep}>
              <div className="fg">
                <label className="label">Step Name</label>
                <input className="inp" value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Manager Review" required />
              </div>
              <div className="fg">
                <label className="label">Step Type</label>
                <select className="sel" value={type} onChange={e => setType(e.target.value)}>
                  <option value="task">Task</option>
                  <option value="approval">Approval</option>
                  <option value="notification">Notification</option>
                </select>
              </div>
              <button type="submit" className="btn btn-primary">Add Step</button>
            </form>
          </div>
        </div>

        <div className="card">
          <div className="card-header"><div className="card-title">Workflow Steps</div></div>
          <div className="card-pad">
            {steps.length === 0 ? (
              <EmptyState title="No Steps" description="Add your first step to this workflow." />
            ) : (
              <div className="timeline">
                {steps.sort((a,b) => a.order - b.order).map(step => (
                  <div key={step._id} className="list-item" style={{ marginBottom: 10 }}>
                    <div className="li-num">{step.order}</div>
                    <div className="li-body">
                      <div className="li-name">{step.name}</div>
                      <Badge value={step.step_type} />
                    </div>
                    <div className="td-action">
                      <button className="btn btn-secondary btn-sm" onClick={() => navigate(`/rules/${step._id}`)}>Rules</button>
                      <button className="btn btn-danger btn-sm" onClick={(e) => handleDeleteStep(step._id, e)}>Delete</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
