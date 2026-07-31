import { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import NotificationBell from '../components/NotificationBell';

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const isAdmin = user?.role === 'ADMIN';

  const [companies, setCompanies] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [users, setUsers] = useState([]);
  const [status, setStatus] = useState(null);
  const [isAssigning, setIsAssigning] = useState(false);

  const [companyForm, setCompanyForm] = useState({ name: '', industry: '' });
  const [contactForm, setContactForm] = useState({ name: '', email: '', phone: '', companyId: '' });
  const [assignForm, setAssignForm] = useState({ userId: '', targetType: 'COMPANY', targetId: '', role: 'OWNER' });

  async function loadAll() {
    const [c, k, u] = await Promise.all([
      api.get('/companies'),
      api.get('/contacts'),
      api.get('/users'),
    ]);
    setCompanies(c.data);
    setContacts(k.data);
    setUsers(u.data);
  }

  useEffect(() => { loadAll(); }, []);

  function flash(message, type = 'success') {
    setStatus({ message, type });
    setTimeout(() => setStatus(null), 4000);
  }

  async function createCompany(e) {
    e.preventDefault();
    try {
      await api.post('/companies', companyForm);
      setCompanyForm({ name: '', industry: '' });
      flash('Company created.');
      loadAll();
    } catch (err) {
      flash(err.response?.data?.error || 'Could not create company. Please try again.', 'error');
    }
  }

  async function createContact(e) {
    e.preventDefault();
    try {
      await api.post('/contacts', { ...contactForm, companyId: contactForm.companyId || null });
      setContactForm({ name: '', email: '', phone: '', companyId: '' });
      flash('Contact created.');
      loadAll();
    } catch (err) {
      flash(err.response?.data?.error || 'Could not create contact. Please try again.', 'error');
    }
  }

  async function createAssignment(e) {
    e.preventDefault();
    if (isAssigning) return;

    const selectedUser = users.find((u) => String(u.id) === assignForm.userId);
    const targets = assignForm.targetType === 'COMPANY' ? companies : contacts;
    const selectedTarget = targets.find((t) => String(t.id) === assignForm.targetId);

    setIsAssigning(true);
    try {
      await api.post('/assignments', {
        userId: Number(assignForm.userId),
        targetType: assignForm.targetType,
        targetId: Number(assignForm.targetId),
        role: assignForm.role,
      });
      flash(`Assigned and notified ${selectedUser?.name || 'user'} about ${selectedTarget?.name || 'the target'}.`);
      setAssignForm((prev) => ({ ...prev, userId: '', targetId: '' }));
    } catch (err) {
      flash(err.response?.data?.error || 'Assignment failed. No notification was sent.', 'error');
    } finally {
      setIsAssigning(false);
    }
  }

  return (
    <div className="dashboard">
      <header className="topbar">
        <span className="mark">WIRE</span>
        <div className="topbar-right">
          <span className="me">{user.name} &middot; <em>{user.role}</em></span>
          <NotificationBell />
          <button className="link-btn" onClick={logout}>Sign out</button>
        </div>
      </header>

      {status && (
        <div className={`flash ${status.type}`} role="status" aria-live="polite">
          {status.message}
        </div>
      )}

      <div className="grid">
        <section className="panel">
          <h2>Companies</h2>
          {isAdmin && (
            <form onSubmit={createCompany} className="inline-form">
              <input
                placeholder="Company name"
                value={companyForm.name}
                onChange={(e) => setCompanyForm({ ...companyForm, name: e.target.value })}
                required
              />
              <input
                placeholder="Industry (optional)"
                value={companyForm.industry}
                onChange={(e) => setCompanyForm({ ...companyForm, industry: e.target.value })}
              />
              <button type="submit">Add</button>
            </form>
          )}
          <ul className="record-list">
            {companies.map((c) => (
              <li key={c.id}>
                <strong>{c.name}</strong> {c.industry && <span className="muted">&middot; {c.industry}</span>}
                <span className="muted"> (id: {c.id})</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="panel">
          <h2>Contacts</h2>
          {isAdmin && (
            <form onSubmit={createContact} className="inline-form">
              <input
                placeholder="Contact name"
                value={contactForm.name}
                onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                required
              />
              <input
                placeholder="Email (optional)"
                value={contactForm.email}
                onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
              />
              <select
                value={contactForm.companyId}
                onChange={(e) => setContactForm({ ...contactForm, companyId: e.target.value })}
              >
                <option value="">No company</option>
                {companies.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
              <button type="submit">Add</button>
            </form>
          )}
          <ul className="record-list">
            {contacts.map((c) => (
              <li key={c.id}>
                <strong>{c.name}</strong>{' '}
                {c.Company && <span className="muted">&middot; {c.Company.name}</span>}
                <span className="muted"> (id: {c.id})</span>
              </li>
            ))}
          </ul>
        </section>

        {isAdmin && (
          <section className="panel">
            <h2>Assign a user</h2>
            <form onSubmit={createAssignment} className="stacked-form">
              <label>
                User
                <select value={assignForm.userId} onChange={(e) => setAssignForm({ ...assignForm, userId: e.target.value })} required>
                  <option value="">Select user</option>
                  {users.map((u) => (
                    <option key={u.id} value={u.id}>{u.name} ({u.email})</option>
                  ))}
                </select>
              </label>
              <label>
                Assign to
                <select value={assignForm.targetType} onChange={(e) => setAssignForm({ ...assignForm, targetType: e.target.value, targetId: '' })}>
                  <option value="COMPANY">Company</option>
                  <option value="CONTACT">Contact</option>
                </select>
              </label>
              <label>
                {assignForm.targetType === 'COMPANY' ? 'Company' : 'Contact'}
                <select value={assignForm.targetId} onChange={(e) => setAssignForm({ ...assignForm, targetId: e.target.value })} required>
                  <option value="">Select</option>
                  {(assignForm.targetType === 'COMPANY' ? companies : contacts).map((t) => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>
              </label>
              <label>
                Role
                <select value={assignForm.role} onChange={(e) => setAssignForm({ ...assignForm, role: e.target.value })}>
                  <option value="OWNER">Owner</option>
                  <option value="COLLABORATOR">Collaborator</option>
                  <option value="VIEWER">Viewer</option>
                </select>
              </label>
              <button type="submit" disabled={isAssigning || !assignForm.userId || !assignForm.targetId}>
                {isAssigning ? 'Assigning...' : 'Assign & notify'}
              </button>
            </form>
          </section>
        )}
      </div>
    </div>
  );
}


