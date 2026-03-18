import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getIssues, createIssue } from '../api/api';
import LocationMap from '../components/LocationMap';

export default function UserDashboard() {
  const { user } = useAuth();
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: 'road_damage',
    address: '',
    lat: 17.385,
    lng: 78.4867
  });
  const [imageFile, setImageFile] = useState(null);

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const fd = new FormData();
      fd.append('title', form.title);
      fd.append('description', form.description);
      fd.append('category', form.category);
      fd.append('address', form.address);
      fd.append('lat', form.lat);
      fd.append('lng', form.lng);
      if (imageFile) fd.append('image', imageFile);
      await createIssue(fd);
      setSuccess('Issue reported successfully!');
      setForm({ title: '', description: '', category: 'road_damage', address: '', lat: 17.385, lng: 78.4867 });
      setImageFile(null);
      setShowForm(false);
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
        <h2>Welcome, {user?.name}</h2>
        <p style={{ color: '#6b7280', marginBottom: '1.5rem' }}>Report and track city issues</p>

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        {user?.role === 'user' && !showForm && (
          <button className="btn btn-secondary" onClick={() => setShowForm(true)} style={{ marginBottom: '1.5rem' }}>
            + Report New Issue
          </button>
        )}
        {showForm && (
          <div className="report-form">
            <h3>Report a City Issue</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Title</label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Pothole on Main Street"
                  required
                />
              </div>
              <div className="form-group">
                <label>Category</label>
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                  <option value="road_damage">Road Damage</option>
                  <option value="drainage">Drainage Problem</option>
                  <option value="streetlight">Street Light</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Describe the issue..."
                  required
                />
              </div>
              <div className="form-group">
                <label>Location (click on map or drag marker)</label>
                <LocationMap
                  lat={form.lat}
                  lng={form.lng}
                  onLocationChange={(lat, lng) => setForm({ ...form, lat, lng })}
                />
              </div>
              <div className="form-group">
                <label>Address (optional)</label>
                <input
                  type="text"
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  placeholder="Street, area, landmark"
                />
              </div>
              <div className="form-group">
                <label>Upload Image</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                />
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button type="submit" className="btn btn-primary" style={{ width: 'auto' }}>Submit Report</button>
                <button type="button" className="btn" onClick={() => setShowForm(false)} style={{ background: '#e5e7eb', color: '#374151' }}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        <h3 style={{ marginTop: '2rem', marginBottom: '1rem' }}>{user?.role === 'admin' ? 'All Issues' : 'My Reported Issues'}</h3>
        {loading ? (
          <p>Loading...</p>
        ) : issues.length === 0 ? (
          <div className="empty-state">
            <p>No issues reported yet.</p>
            <p>Click "Report New Issue" to report a city problem.</p>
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
                  <p style={{ marginTop: '0.5rem' }}>{getStatusBadge(issue.status)}</p>
                  {issue.adminNotes && (
                    <p style={{ marginTop: '0.5rem', fontStyle: 'italic', color: '#4b5563' }}>
                      Admin: {issue.adminNotes}
                    </p>
                  )}
                  {issue.resolvedAt && (
                    <p style={{ fontSize: '0.8rem', color: '#059669', marginTop: '0.3rem' }}>
                      Resolved on {new Date(issue.resolvedAt).toLocaleDateString()}
                    </p>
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
