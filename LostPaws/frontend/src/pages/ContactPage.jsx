import { useEffect, useState } from 'react';
import { MessageSquareHeart } from 'lucide-react';
import { apiFetch } from '../api/client';

export default function ContactPage() {
  const [name, setName] = useState('');
  const [usn, setUsn] = useState('');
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

    if (!name.trim() || !message.trim()) {
      setError('Please enter your name and review.');
      return;
    }

    setSubmitting(true);
    try {
      const data = await apiFetch('/reviews', {
        method: 'POST',
        body: {
          name: name.trim(),
          usn: usn.trim(),
          message: message.trim(),
        },
      });
      setReviews((prev) => [data.review, ...prev]);
      setName('');
      setUsn('');
      setMessage('');
      setSuccess('Thank you for sharing your review!');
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
          <h1 className="page-title">Contact &amp; Reviews</h1>
          <p className="page-subtitle">
            Share your name, USN, and feedback with the LOST PAWS community.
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
            <label htmlFor="contactUsn">USN</label>
            <input
              id="contactUsn"
              name="usn"
              type="text"
              placeholder="e.g. 1MS22CS001"
              value={usn}
              onChange={(e) => setUsn(e.target.value)}
            />
          </div>

          <div className="field form-full">
            <label htmlFor="contactReview">Review *</label>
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
                  <div style={{ fontWeight: 700 }}>
                    {rev.name}
                    {rev.usn ? (
                      <span style={{ fontWeight: 500, color: 'var(--text-muted)', marginLeft: '0.5rem', fontSize: '0.88rem' }}>
                        ({rev.usn})
                      </span>
                    ) : null}
                  </div>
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
