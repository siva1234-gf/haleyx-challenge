import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/api';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';

export default function RuleEditor() {
  const { stepId } = useParams();
  const navigate = useNavigate();
  const [rules, setRules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ condition: '', priority: 1, next_step_id: '' });

  useEffect(() => {
    if (stepId) {
      setLoading(true);
      api.getRules(stepId)
        .then(res => setRules(res.data || []))
        .catch(console.error)
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [stepId]);

  const handleAddRule = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...form };
      if (!payload.next_step_id || payload.next_step_id.trim() === '') {
         payload.next_step_id = null;
      }
      const res = await api.addRule(stepId, payload);
      setRules([...rules, res.data]);
      setForm({ condition: '', priority: 1, next_step_id: '' });
    } catch (e) {
      alert(e.message);
    }
  };

  if (loading) return <Loader text="Loading rules..." />;

  if (!stepId) {
    return <EmptyState icon="👈" title="Access via Editor" description="Please select a step from the Workflow Editor to manage its rules." action={<button className="btn btn-primary" onClick={() => navigate('/editor')}>Go to Editor</button>} />;
  }

  return (
    <>
      <div className="ph">
        <div className="ph-left">
          <button className="btn btn-ghost btn-sm" onClick={() => window.history.back()}>← Back</button>
          <h1>Step Rules</h1>
        </div>
      </div>

      <div className="exec-layout">
        <div className="card">
          <div className="card-header"><div className="card-title">Add Routing Rule</div></div>
          <div className="card-pad">
            <form className="form" onSubmit={handleAddRule}>
              <div className="fg">
                <label className="label">Condition</label>
                <input className="inp" placeholder='e.g. amount > 100' value={form.condition} onChange={e => setForm({...form, condition: e.target.value})} required />
              </div>
              <div className="fg">
                <label className="label">Priority</label>
                <input type="number" className="inp" value={form.priority} onChange={e => setForm({...form, priority: Number(e.target.value)})} />
              </div>
              <div className="fg">
                <label className="label">Next Step ID (Optional)</label>
                <input className="inp" placeholder="Blank means end of workflow" value={form.next_step_id} onChange={e => setForm({...form, next_step_id: e.target.value})} />
              </div>
              <button type="submit" className="btn btn-primary">Save Rule</button>
            </form>
          </div>
        </div>

        <div className="card">
          <div className="card-header"><div className="card-title">Existing Rules</div></div>
          <div className="card-pad">
            {rules.length === 0 ? <EmptyState title="No Rules" description="This step has no routing logic yet." /> : (
              <div className="timeline">
                {rules.sort((a,b) => a.priority - b.priority).map(rule => (
                  <div key={rule._id} className="rule-item" style={{ marginBottom: 10 }}>
                    <div className="r-pri">P{rule.priority}</div>
                    <div className="r-body">
                      <div className="r-cond">{rule.condition}</div>
                      <div className="r-next">Next → {rule.next_step_id || 'End'}</div>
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
