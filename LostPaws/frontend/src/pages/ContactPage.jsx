import { useEffect, useState } from 'react';
import { Mail, Send, Trash2 } from 'lucide-react';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function ContactPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(isAdmin);
  const [submitting, setSubmitting] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (!isAdmin) return;
    let active = true;
    apiFetch('/reviews')
      .then((data) => {
        if (active) {
          setMessages(data.reviews || []);
          setError('');
        }
      })
      .catch((err) => {
        if (active) setError(err.message || 'Failed to load messages.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [isAdmin]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError('');
    setSuccess('');

    if (!name.trim() || !email.trim() || !message.trim()) {
      setError('Please enter your name, email, and message.');
      return;
    }

    setSubmitting(true);
    try {
      await apiFetch('/reviews', {
        method: 'POST',
        body: {
          name: name.trim(),
          email: email.trim(),
          message: message.trim(),
        },
      });
      setName('');
      setEmail('');
      setMessage('');
      setSuccess('Thank you! Your message has been sent to the LOST PAWS team.');
    } catch (err) {
      setError(err.message || 'Failed to send message.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    setBusyId(id);
    setError('');
    try {
      await apiFetch(`/reviews/${id}`, { method: 'DELETE' });
      setMessages((prev) => prev.filter((m) => m._id !== id));
    } catch (err) {
      setError(err.message || 'Failed to delete message.');
    } finally {
      setBusyId(null);
    }
  };

  if (isAdmin) {
    return (
      <div style={{ maxWidth: 780, margin: '0 auto' }}>
        <div className="page-header">
          <div>
            <h1 className="page-title">Contact Inbox</h1>
            <p className="page-subtitle">
              Messages and feedback sent by users through Contact Us.
            </p>
          </div>
        </div>

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        {loading ? (
          <div className="loading-state">Loading messages...</div>
        ) : messages.length === 0 ? (
          <div className="empty-state">
            <p style={{ margin: 0 }}>No messages from users yet.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
            {messages.map((item) => (
              <div key={item._id} className="card" style={{ padding: '1.1rem 1.25rem' }}>
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.5rem',
                    marginBottom: '0.45rem',
                  }}
                >
                  <div>
                    <strong style={{ fontSize: '1rem' }}>{item.name}</strong>
                    {item.email && (
                      <a
                        href={`mailto:${item.email}`}
                        style={{
                          marginLeft: '0.6rem',
                          fontSize: '0.88rem',
                          color: 'var(--primary)',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.25rem',
                        }}
                      >
                        <Mail size={13} />
                        <span>{item.email}</span>
                      </a>
                    )}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {new Date(item.createdAt).toLocaleDateString()}
                    </span>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => handleDelete(item._id)}
                      disabled={busyId === item._id}
                      aria-label="Delete message"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                <p style={{ margin: 0, whiteSpace: 'pre-line' }}>{item.message}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 680, margin: '0 auto' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Contact Us</h1>
          <p className="page-subtitle">
            Have a question or want to thank someone for helping? Send us a message.
          </p>
        </div>
      </div>

      <form className="card" onSubmit={handleSubmit}>
        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}
        {success && (
          <div className="alert alert-success" role="status">
            {success}
          </div>
        )}

        <div className="form-grid">
          <div className="field">
            <label htmlFor="contactName">Name *</label>
            <input
              id="contactName"
              name="name"
              type="text"
              required
              placeholder="Enter your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor="contactEmail">Email *</label>
            <input
              id="contactEmail"
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="field form-full">
            <label htmlFor="contactReview">Message *</label>
            <textarea
              id="contactReview"
              name="message"
              required
              placeholder="Thank you so much for helping me find my pet."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </div>
        </div>

        <div style={{ marginTop: '1.25rem', display: 'flex', justifyContent: 'flex-end' }}>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            <Send size={15} />
            <span>{submitting ? 'Sending...' : 'Send Message'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
