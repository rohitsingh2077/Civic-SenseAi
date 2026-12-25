import { useState } from 'react';
import { apiFetch } from '../api';

export default function OtpForm({ email, onVerified }) {
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!/^\d{6}$/.test(otp)) {
      setError('Enter the 6-digit code from your email.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      await apiFetch('/auth/verify-email', {
        method: 'POST',
        body: JSON.stringify({ email, otp }),
      });
      onVerified();
    } catch (err) {
      setError(err.message || 'Could not verify the code. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <p style={{ color: 'var(--text-secondary)', fontSize: 14, margin: '12px 0 20px' }}>
        We sent a 6-digit verification code to <strong>{email}</strong>.
      </p>

      {error && (
        <div role="alert" style={{ background: 'var(--status-open-bg)', color: 'var(--status-open)', padding: '10px 14px', borderRadius: 'var(--radius-md)', fontSize: 13, marginBottom: 16 }}>
          {error}
        </div>
      )}

      <div className="form-group">
        <label htmlFor="email-otp" className="form-label">Verification code</label>
        <input
          id="email-otp"
          className="form-input"
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="[0-9]{6}"
          maxLength={6}
          placeholder="000000"
          value={otp}
          onChange={(event) => setOtp(event.target.value.replace(/\D/g, '').slice(0, 6))}
          required
          style={{ background: 'transparent', padding: 14, borderRadius: 8, textAlign: 'center', letterSpacing: '0.4em', fontSize: 20 }}
        />
      </div>

      <button
        type="submit"
        className="btn btn-primary"
        disabled={loading || otp.length !== 6}
        style={{ width: '100%', justifyContent: 'center', padding: 14, fontSize: 15, borderRadius: 'var(--radius-full)' }}
      >
        {loading ? <span className="spinner" /> : 'Verify email'}
      </button>
    </form>
  );
}