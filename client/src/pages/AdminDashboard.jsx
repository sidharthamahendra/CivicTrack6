import { useState, useEffect } from 'react';
import { getIssues, updateIssueStatus } from '../api/api';

export default function AdminDashboard() {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [adminNotes, setAdminNotes] = useState('');

  const loadIssues = async () => {
    try {
      const data = await getIssues();
      setIssues(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadIssues();
  }, []);

  const handleStatusChange = async (id, status) => {
    setError('');
    setSuccess('');
    try {
      await updateIssueStatus(id, status, adminNotes || undefined);
      setSuccess('Status updated! User will see the change in their dashboard.');
      setEditingId(null);
      setAdminNotes('');
      loadIssues();
    } catch (err) {
      setError(err.message);
    }
  };

  const getStatusBadge = (status) => {
    const c = status === 'pending' ? 'badge-pending' : status === 'in_progress' ? 'badge-in_progress' : 'badge-resolved';
    return <span className={`badge ${c}`}>{status.replace('_', ' ')}</span>;
  };

  return (
    <div className="dashboard">
      <div className="container">
        <h2>Admin Dashboard</h2>
        <p style={{ color: '#6b7280', marginBottom: '1.5rem' }}>
          Track and manage all reported issues. Update status to notify citizens.
        </p>

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        {loading ? (
          <p>Loading...</p>
        ) : issues.length === 0 ? (
          <div className="empty-state">
            <p>No issues reported yet.</p>
          </div>
        ) : (
          <div className="issue-list">
            {issues.map((issue) => (
              <div key={issue._id} className="issue-card">
                {issue.image && (
                  <img src={issue.image} alt={issue.title} />
                )}
                <div className="issue-info">
                  <h4>{issue.title}</h4>
                  <p>{issue.description}</p>
                  <p style={{ fontSize: '0.85rem', marginTop: '0.3rem' }}>
                    {issue.location?.address || `Lat: ${issue.location?.lat}, Lng: ${issue.location?.lng}`}
                  </p>
                  <p style={{ marginTop: '0.3rem', color: '#6b7280', fontSize: '0.9rem' }}>
                    Reported by: {issue.reportedBy?.name} ({issue.reportedBy?.email})
                  </p>
                  <p style={{ marginTop: '0.5rem' }}>{getStatusBadge(issue.status)}</p>
                  {issue.adminNotes && (
                    <p style={{ marginTop: '0.5rem', fontStyle: 'italic', color: '#4b5563' }}>
                      Notes: {issue.adminNotes}
                    </p>
                  )}
                  {editingId === issue._id && (
                    <div style={{ marginTop: '0.75rem' }}>
                      <input
                        type="text"
                        placeholder="Admin notes (optional)"
                        value={adminNotes}
                        onChange={(e) => setAdminNotes(e.target.value)}
                        style={{ width: '100%', padding: '0.5rem', marginBottom: '0.5rem', borderRadius: '6px', border: '1px solid #d1d5db' }}
                      />
                      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                        <button className="btn btn-secondary" onClick={() => handleStatusChange(issue._id, 'in_progress')} style={{ padding: '0.4rem 0.8rem', fontSize: '0.9rem' }}>
                          In Progress
                        </button>
                        <button className="btn btn-primary" onClick={() => handleStatusChange(issue._id, 'resolved')} style={{ padding: '0.4rem 0.8rem', fontSize: '0.9rem' }}>
                          Mark Resolved
                        </button>
                        <button className="btn" onClick={() => { setEditingId(null); setAdminNotes(''); }} style={{ background: '#e5e7eb', color: '#374151', padding: '0.4rem 0.8rem' }}>
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </div>
                <div className="issue-actions">
                  {issue.status !== 'resolved' && editingId !== issue._id && (
                    <button className="btn btn-secondary" onClick={() => setEditingId(issue._id)} style={{ padding: '0.4rem 0.8rem', fontSize: '0.9rem' }}>
                      Update Status
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
