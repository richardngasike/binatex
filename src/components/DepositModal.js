import { useState, useEffect } from 'react';
import { initiateDeposit, checkPaymentStatus } from '../lib/api';
// styles loaded globally via globals.css

const PRESET_AMOUNTS = [500, 1000, 2000, 5000, 10000, 20000];

export default function DepositModal({ onClose, onSuccess }) {
  const [phone, setPhone] = useState('');
  const [amount, setAmount] = useState('');
  const [selectedPreset, setSelectedPreset] = useState(null);
  const [loading, setLoading] = useState(false);
  const [stage, setStage] = useState('form'); // form | processing | success | error
  const [error, setError] = useState('');
  const [checkoutId, setCheckoutId] = useState(null);

  const handlePreset = (val) => {
    setSelectedPreset(val);
    setAmount(String(val));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const amt = Number(amount);
    if (!amt || amt < 10) return setError('Minimum deposit is KES 10');
    if (!phone) return setError('Please enter your M-Pesa phone number');

    const cleanPhone = phone.replace(/\D/g, '');
    let formattedPhone = cleanPhone;
    if (cleanPhone.startsWith('0')) formattedPhone = '254' + cleanPhone.slice(1);
    else if (cleanPhone.startsWith('+')) formattedPhone = cleanPhone.slice(1);
    if (!formattedPhone.startsWith('254') || formattedPhone.length !== 12) {
      return setError('Enter a valid Kenyan phone number (e.g., 0712345678)');
    }

    setLoading(true);
    setStage('processing');

    try {
      const res = await initiateDeposit({ phone: formattedPhone, amount: amt });
      const { CheckoutRequestID } = res.data;
      setCheckoutId(CheckoutRequestID);
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to initiate payment';
      setError(msg);
      setStage('error');
      setLoading(false);
    }
  };

  // Poll for payment status
  useEffect(() => {
    if (!checkoutId) return;
    let tries = 0;
    const maxTries = 20;

    const interval = setInterval(async () => {
      tries++;
      try {
        const res = await checkPaymentStatus(checkoutId);
        const { status } = res.data;
        if (status === 'completed') {
          clearInterval(interval);
          setStage('success');
          setLoading(false);
          setTimeout(() => { onSuccess(); onClose(); }, 2000);
        } else if (status === 'failed') {
          clearInterval(interval);
          setError('Payment failed or was cancelled. Please try again.');
          setStage('error');
          setLoading(false);
        }
      } catch {}
      if (tries >= maxTries) {
        clearInterval(interval);
        setError('Payment verification timed out. If you paid, your balance will update soon.');
        setStage('error');
        setLoading(false);
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [checkoutId]);

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2 className="modal-title">💳 Deposit via M-Pesa</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <div className="modal-body">
          {stage === 'form' && (
            <form onSubmit={handleSubmit}>
              <div className="mpesa-logo">
                <div className="mpesa-icon">📱</div>
                <div className="mpesa-info">
                  <h4>M-Pesa STK Push</h4>
                  <p>You'll receive a prompt on your phone</p>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">M-Pesa Phone Number</label>
                <input
                  type="tel"
                  className="form-input"
                  placeholder="e.g. 0712345678"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Quick Amount (KES)</label>
                <div className="amount-presets">
                  {PRESET_AMOUNTS.map(a => (
                    <button
                      key={a}
                      type="button"
                      className={`amount-preset-btn ${selectedPreset === a ? 'selected' : ''}`}
                      onClick={() => handlePreset(a)}
                    >
                      {a.toLocaleString()}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Amount (KES)</label>
                <input
                  type="number"
                  className="form-input"
                  placeholder="Enter amount"
                  value={amount}
                  onChange={e => { setAmount(e.target.value); setSelectedPreset(null); }}
                  min="10"
                  required
                />
              </div>

              {error && <div className="alert alert-error">{error}</div>}

              <div className="deposit-steps">
                <div className="deposit-step">
                  <div className="step-num">1</div>
                  <span>Click "Pay Now" below</span>
                </div>
                <div className="deposit-step">
                  <div className="step-num">2</div>
                  <span>Check your phone for M-Pesa prompt</span>
                </div>
                <div className="deposit-step">
                  <div className="step-num">3</div>
                  <span>Enter your M-Pesa PIN to confirm</span>
                </div>
                <div className="deposit-step">
                  <div className="step-num">4</div>
                  <span>Your balance will update automatically</span>
                </div>
              </div>

              <button type="submit" className="btn btn-success btn-full" style={{ marginTop: '20px' }}>
                📲 Pay Now – KES {Number(amount || 0).toLocaleString()}
              </button>
            </form>
          )}

          {stage === 'processing' && (
            <div className="processing-state">
              <div className="processing-icon">⏳</div>
              <h3 className="processing-title">Check Your Phone</h3>
              <p className="processing-sub">
                An M-Pesa STK push has been sent to <strong>{phone}</strong>.<br />
                Please enter your M-Pesa PIN to complete the payment.<br />
                <br />
                Waiting for confirmation...
              </p>
              <div style={{ marginTop: '16px' }}>
                <div className="spinner" style={{ margin: '0 auto' }} />
              </div>
            </div>
          )}

          {stage === 'success' && (
            <div className="success-state">
              <div className="success-icon">✅</div>
              <h3 className="processing-title" style={{ color: 'var(--accent-green)' }}>
                Payment Successful!
              </h3>
              <p className="processing-sub">
                KES {Number(amount).toLocaleString()} has been added to your wallet.
              </p>
            </div>
          )}

          {stage === 'error' && (
            <div>
              <div className="alert alert-error" style={{ textAlign: 'center', padding: '20px' }}>
                <div style={{ fontSize: '32px', marginBottom: '12px' }}>❌</div>
                {error}
              </div>
              <button
                className="btn btn-primary btn-full"
                onClick={() => { setStage('form'); setError(''); }}
              >
                Try Again
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
