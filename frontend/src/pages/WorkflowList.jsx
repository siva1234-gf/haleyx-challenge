import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/api';
import Badge from '../components/Badge';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import Modal from '../components/Modal';

export default function WorkflowList() {
  const navigate = useNavigate();
  const [workflows, setWorkflows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.getWorkflows();
      setWorkflows(res.data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleDelete = async (id, wfName) => {
    if (window.confirm(`Are you sure you want to completely delete "${wfName}"? This action cannot be undone.`)) {
      try {
        await api.deleteWorkflow(id);
        load();
      } catch (e) {
        alert(e.message);
      }
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const res = await api.createWorkflow({ name, is_active: true });
      setShowModal(false);
      setName('');
      navigate(`/editor/${res.data._id}`);
    } catch (e) {
      alert(e.message);
    }
  };

  if (loading) return <Loader text="Loading workflows..." />;

  return (
    <>
      <div className="ph">
        <div className="ph-left">
          <h1>Workflows</h1>
          <p>Manage and monitor your automation workflows</p>
        </div>
        <div className="ph-right">
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            ＋ Create Workflow
          </button>
        </div>
      </div>

      <div className="card">
        <div className="tbl-wrap" style={{ border: 'none' }}>
          {workflows.length === 0 ? (
            <EmptyState 
              icon="⚙️" 
              title="No Workflows Found" 
              description="Get started by creating your first automation workflow."
              action={<button className="btn btn-primary" onClick={() => setShowModal(true)}>Create Workflow</button>}
            />
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Version</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {workflows.map(wf => (
                  <tr key={wf._id}>
                    <td className="bold">{wf.name}</td>
                    <td>v{wf.version}</td>
                    <td><Badge value={wf.is_active ? 'active' : 'inactive'} /></td>
                    <td>
                      <div className="td-action">
                        <button className="btn btn-secondary btn-sm" onClick={() => navigate(`/editor/${wf._id}`)}>Edit Steps</button>
                        <button className="btn btn-success btn-sm" onClick={() => navigate(`/execute/${wf._id}`)}>Run</button>
                        <button className="btn btn-danger btn-sm td-del" onClick={() => handleDelete(wf._id, wf.name)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {showModal && (
        <Modal title="Create New Workflow" onClose={() => setShowModal(false)}>
          <form className="form" onSubmit={handleCreate}>
            <div className="fg">
              <label className="label">Workflow Name</label>
              <input 
                className="inp" 
                placeholder="e.g. Employee Onboarding" 
                value={name} 
                onChange={e => setName(e.target.value)} 
                required 
              />
            </div>
            <div className="form-actions">
              <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary">Create Workflow</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
