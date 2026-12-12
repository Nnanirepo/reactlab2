import { useEffect, useState } from 'react';
import { MessageSquareHeart } from 'lucide-react';
import { apiFetch } from '../api/client';

export default function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    let active = true;
    apiFetch('/reviews')
      .then((data) => {
        if (active) setReviews(data.reviews || []);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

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
      setReviews((prev) => [data.review, ...prev]);
      setName('');
      setEmail('');
      setMessage('');
      setSuccess('Thank you! Your message has been sent.');
    } catch (err) {
      setError(err.message || 'Failed to submit review.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ maxWidth: 760, margin: '0 auto' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Contact Us</h1>
          <p className="page-subtitle">
            Send us a message or share your feedback with the LOST PAWS community.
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
            <label htmlFor="contactReview">Message / Review *</label>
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
            <MessageSquareHeart size={16} />
            <span>{submitting ? 'Submitting...' : 'Submit Review'}</span>
          </button>
        </div>
      </form>

      <section>
        <h2 className="section-title" style={{ marginBottom: '1rem' }}>
          Community Reviews
        </h2>
        {loading ? (
          <div className="loading-state">Loading reviews...</div>
        ) : reviews.length === 0 ? (
          <div className="empty-state">
            <p style={{ margin: 0 }}>No reviews yet. Be the first to share your story!</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {reviews.map((rev) => (
              <div key={rev._id} className="card" style={{ padding: '1.1rem 1.25rem' }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', marginBottom: '0.4rem' }}>
                  <div style={{ fontWeight: 700 }}>{rev.name}</div>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    {new Date(rev.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <p style={{ margin: 0, color: 'var(--text)' }}>{rev.message}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
