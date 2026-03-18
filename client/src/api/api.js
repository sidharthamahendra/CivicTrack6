const API_BASE = '';

function getToken() {
  return localStorage.getItem('token');
}

export async function fetchWithAuth(url, options = {}) {
  const token = getToken();
  const headers = {
    ...options.headers,
    ...(token && { Authorization: `Bearer ${token}` })
  };
  const res = await fetch(API_BASE + url, { ...options, headers });
  return res;
}

export async function getIssues() {
  const res = await fetchWithAuth('/api/issues');
  if (!res.ok) throw new Error('Failed to fetch issues');
  return res.json();
}

export async function createIssue(formData) {
  const res = await fetchWithAuth('/api/issues', {
    method: 'POST',
    body: formData
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.message || 'Failed to create issue');
  }
  return res.json();
}

export async function updateIssueStatus(id, status, adminNotes) {
  const res = await fetchWithAuth(`/api/issues/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status, adminNotes })
  });
  if (!res.ok) throw new Error('Failed to update issue');
  return res.json();
}
