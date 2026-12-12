import { useEffect, useState } from 'react';
import { Mail, Send, Trash2 } from 'lucide-react';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function ContactPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [message, setMessage] = useState('');
  const [threads, setThreads] = useState([]);
  const [replyDrafts, setReplyDrafts] = useState({});
  const [loading, setLoading] = useState(Boolean(user));
  const [submitting, setSubmitting] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (!user) return;
    let active = true;
    const endpoint = isAdmin ? '/reviews' : '/reviews/my';

    const loadThreads = (isInitial = false) => {
      apiFetch(endpoint)
        .then((data) => {
          if (active) {
            setThreads(data.reviews || []);
            if (isInitial) setError('');
          }
        })
        .catch((err) => {
          if (active && isInitial) {
            setError(err.message || 'Failed to load messages.');
          }
        })
        .finally(() => {
          if (active && isInitial) setLoading(false);
        });
    };

    loadThreads(true);

    const intervalId = setInterval(() => {
      if (document.visibilityState === 'visible') {
        loadThreads(false);
      }
    }, 4000);

    const handleFocus = () => loadThreads(false);
    window.addEventListener('focus', handleFocus);

    return () => {
      active = false;
      clearInterval(intervalId);
      window.removeEventListener('focus', handleFocus);
    };
  }, [user, isAdmin]);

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
      const data = await apiFetch('/reviews', {
        method: 'POST',
        body: {
          name: name.trim(),
          email: email.trim(),
          message: message.trim(),
        },
      });
      if (user) {
        setThreads((prev) => [data.review, ...prev]);
      }
      if (!user) {
        setName('');
        setEmail('');
      }
      setMessage('');
      setSuccess('Thank you! Your message has been sent to the LOST PAWS team.');
    } catch (err) {
      setError(err.message || 'Failed to send message.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReply = async (e, threadId) => {
    e.preventDefault();
    const text = (replyDrafts[threadId] || '').trim();
    if (!text || busyId === threadId) return;

    setBusyId(threadId);
    setError('');
    try {
      const data = await apiFetch(`/reviews/${threadId}/reply`, {
        method: 'POST',
        body: { text },
      });
      setThreads((prev) => prev.map((t) => (t._id === threadId ? data.review : t)));
      setReplyDrafts((prev) => ({ ...prev, [threadId]: '' }));
    } catch (err) {
      setError(err.message || 'Failed to send reply.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id) => {
    setBusyId(id);
    setError('');
    try {
      await apiFetch(`/reviews/${id}`, { method: 'DELETE' });
      setThreads((prev) => prev.filter((m) => m._id !== id));
    } catch (err) {
      setError(err.message || 'Failed to delete message.');
    } finally {
      setBusyId(null);
    }
  };

  const renderThreadCard = (item) => (
    <div key={item._id} className="card" style={{ padding: '1.15rem 1.25rem' }}>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.5rem',
          marginBottom: '0.5rem',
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
          {isAdmin && (
            <button
              type="button"
              className="btn btn-danger btn-sm"
              onClick={() => handleDelete(item._id)}
              disabled={busyId === item._id}
              aria-label="Delete message"
            >
              <Trash2 size={14} />
            </button>
          )}
        </div>
      </div>

      <div
        style={{
          background: 'var(--surface-alt)',
          padding: '0.75rem 0.9rem',
          borderRadius: '8px',
          marginBottom: '0.75rem',
        }}
      >
        <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '0.2rem' }}>
          {item.name}
        </div>
        <p style={{ margin: 0, whiteSpace: 'pre-line' }}>{item.message}</p>
      </div>

      {item.replies && item.replies.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '0.85rem' }}>
          {item.replies.map((rep) => {
            const fromAdmin = rep.senderRole === 'admin';
            return (
              <div
                key={rep._id}
                style={{
                  padding: '0.65rem 0.9rem',
                  borderRadius: '8px',
                  border: '1px solid var(--border)',
                  background: fromAdmin ? 'var(--primary-soft)' : 'var(--surface)',
                  alignSelf: fromAdmin ? 'flex-end' : 'flex-start',
                  maxWidth: '90%',
                  width: 'fit-content',
                }}
              >
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: fromAdmin ? 'var(--primary)' : 'var(--text-muted)', marginBottom: '0.15rem' }}>
                  {fromAdmin ? 'Admin' : rep.senderName || item.name} ·{' '}
                  {new Date(rep.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
                <p style={{ margin: 0, whiteSpace: 'pre-line', fontSize: '0.93rem' }}>{rep.text}</p>
              </div>
            );
          })}
        </div>
      )}

      {user && (
        <form
          onSubmit={(e) => handleReply(e, item._id)}
          style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}
        >
          <input
            type="text"
            placeholder={
              isAdmin
                ? 'Write a reply to this user...'
                : 'Reply back to admin...'
            }
            value={replyDrafts[item._id] || ''}
            onChange={(e) =>
              setReplyDrafts((prev) => ({ ...prev, [item._id]: e.target.value }))
            }
            style={{
              flex: 1,
              minWidth: 180,
              padding: '0.55rem 0.85rem',
              border: '1px solid var(--border)',
              borderRadius: '8px',
              background: 'var(--surface)',
            }}
          />
          <button
            type="submit"
            className="btn btn-primary btn-sm"
            disabled={busyId === item._id || !(replyDrafts[item._id] || '').trim()}
          >
            <Send size={14} />
            <span>{busyId === item._id ? 'Sending...' : 'Reply'}</span>
          </button>
        </form>
      )}
    </div>
  );

  if (isAdmin) {
    return (
      <div style={{ maxWidth: 780, margin: '0 auto' }}>
        <div className="page-header">
          <div>
            <h1 className="page-title">Contact Inbox</h1>
            <p className="page-subtitle">
              View messages from users and reply directly in the thread.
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
        ) : threads.length === 0 ? (
          <div className="empty-state">
            <p style={{ margin: 0 }}>No messages from users yet.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {threads.map(renderThreadCard)}
          </div>
        )}
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 720, margin: '0 auto' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Contact Us</h1>
          <p className="page-subtitle">
            Have a question or need help? Send us a message and check replies here.
          </p>
        </div>
      </div>

      <form className="card" onSubmit={handleSubmit} style={{ marginBottom: '2rem' }}>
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

        <div style={{ marginTop: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
          {!user && (
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Log in with your email to see replies from Admin here.
            </span>
          )}
          <button type="submit" className="btn btn-primary" disabled={submitting} style={{ marginLeft: 'auto' }}>
            <Send size={15} />
            <span>{submitting ? 'Sending...' : 'Send Message'}</span>
          </button>
        </div>
      </form>

      {user && (
        <section>
          <h2 className="section-title" style={{ marginBottom: '1rem' }}>
            Your Messages &amp; Replies
          </h2>
          {loading ? (
            <div className="loading-state">Loading your messages...</div>
          ) : threads.length === 0 ? (
            <div className="empty-state">
              <p style={{ margin: 0 }}>You haven&apos;t sent any messages yet.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {threads.map(renderThreadCard)}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
