import { useEffect, useState } from 'react';
import { X, Gift, ShieldCheck, ArrowCounterClockwise } from '@phosphor-icons/react';
import { useLocation } from 'react-router-dom';

const STORE_KEY = 'luxedge-welcome-shown-v1';
// The coupon is offered in normal page flow and opens only on request.
// Informational and account pages must never be covered by a timed promotion.
export default function WelcomePopup() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'busy' | 'done' | 'error'>('idle');
  const [msg, setMsg] = useState('');
  const [coupon, setCoupon] = useState('');
  const [marketingOptIn, setMarketingOptIn] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        try { localStorage.setItem(STORE_KEY, '1'); } catch { /* storage is optional */ }
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  const dismiss = () => {
    try { localStorage.setItem(STORE_KEY, '1'); } catch { /* storage is optional */ }
    setOpen(false);
  };

  const claim = async () => {
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setState('error');
      setMsg('Please enter a valid email address.');
      return;
    }
    setState('busy');
    setMsg('');
    try {
      const r = await fetch('/api/crm/welcome', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), pageUrl: window.location.pathname, optedIn: marketingOptIn }),
      });
      const j = await r.json().catch(() => null);
      if (j?.ok && j?.couponCode) {
        setCoupon(j.couponCode);
        // A successful claim is a completed first-visit interaction.
        // Prevent the popup from reopening after a refresh.
        try { localStorage.setItem(STORE_KEY, '1'); } catch { /* storage is optional */ }
        setState('done');
      } else {
        setState('error');
        setMsg(j?.error || j?.message || 'Could not claim the coupon right now — try again.');
      }
    } catch {
      setState('error');
      setMsg('Network error — please try again.');
    }
  };

  if (!open) return pathname === '/' || pathname === '/shop' ? (
    <div className="px-4 py-4 text-center bg-white border-t border-gray-100">
      <button type="button" onClick={() => setOpen(true)} className="text-sm text-[#1E4636] underline underline-offset-4">
        Get a first-order discount code
      </button>
    </div>
  ) : null;

  return (
    <div role="dialog" aria-modal="true" aria-label="Welcome to Luxedge"
      className="fixed inset-0 z-[130] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-luxe-black/70 backdrop-blur-sm" onClick={dismiss} />
      <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden">
        {/* Header band */}
        <div className="bg-gradient-to-r from-[#143023] via-[#1E4636] to-[#285A46] px-6 pt-7 pb-6 text-center relative">
          <button onClick={dismiss} aria-label="Close" className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors">
            <X size={16} weight="bold" />
          </button>
          <div className="mx-auto w-14 h-14 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center mb-3">
            <Gift size={26} className="text-white" />
          </div>
          <h2 className="text-xl font-extrabold text-white tracking-tight">Welcome to Luxedge!</h2>
          <p className="text-[13px] text-emerald-100 mt-1.5">Get <span className="font-bold text-white">10% off</span> your first order</p>
        </div>

        <div className="px-6 py-6">
          {/* Trust line */}
          <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-100 rounded-xl px-3.5 py-2.5 mb-4">
            <ShieldCheck size={16} weight="fill" className="text-emerald-600 shrink-0" />
            <p className="text-[12px] text-emerald-800 leading-snug">
              <b>Shop with confidence.</b> Clear policies, helpful support, and shipping details shown before payment.
            </p>
          </div>

          {state === 'done' ? (
            <div className="text-center">
              <p className="text-[13px] text-gray-600 mb-2">Your welcome code — copy it &amp; use at checkout:</p>
              <div className="flex items-center justify-between gap-2 bg-slate-900 rounded-xl px-4 py-3.5">
                <span className="font-mono font-bold text-lg tracking-wider text-amber-300 select-all">{coupon}</span>
                <button
                  onClick={async () => {
                    try {
                      if (!navigator.clipboard) throw new Error('Clipboard unavailable');
                      await navigator.clipboard.writeText(coupon);
                      setMsg('Copied!');
                    } catch {
                      setMsg('Copy was blocked — select the code and copy it manually.');
                    }
                  }}
                  className="px-3 py-1.5 bg-[#1E4636] hover:bg-[#143023] text-white text-xs font-semibold rounded-lg transition-colors">
                  Copy
                </button>
              </div>
              <p className="text-[11px] text-gray-400 mt-2">{msg || 'One-time use · applies automatically at checkout'}</p>
              <button onClick={dismiss} className="mt-4 w-full py-3 bg-gradient-to-r from-[#1E4636] to-[#143023] hover:from-[#285A46] hover:to-[#1E4636] text-white text-sm font-bold rounded-xl transition-all">
                Start Shopping →
              </button>
            </div>
          ) : (
            <>
              <label htmlFor="welcome-popup-email" className="block text-[12px] font-semibold text-gray-700 mb-1.5">Enter your email for the 10% code</label>
              <input
                id="welcome-popup-email"
                type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com"
                onKeyDown={(e) => { if (e.key === 'Enter') void claim(); }}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-200 focus:border-[#1E4636] transition-all"
              />
              {state === 'error' && <p className="text-[12px] text-red-600 mt-2">{msg}</p>}
              <button onClick={claim} disabled={state === 'busy'}
                className="mt-3 w-full py-3 bg-gradient-to-r from-[#1E4636] to-[#143023] hover:from-[#285A46] hover:to-[#1E4636] disabled:opacity-60 text-white text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-2">
                {state === 'busy' ? (
                  <><ArrowCounterClockwise size={16} className="animate-spin" /> Claiming…</>
                ) : (
                  <><Gift size={16} /> Claim My 10% Coupon</>
                )}
              </button>
              <label className="mt-3 flex items-start gap-2 text-[11px] leading-snug text-gray-500 cursor-pointer">
                <input type="checkbox" checked={marketingOptIn} onChange={(e) => setMarketingOptIn(e.target.checked)} className="mt-0.5 accent-[#1E4636]" />
                <span>I would like to receive Luxedge product updates and offers. You can unsubscribe anytime.</span>
              </label>
              <p className="text-[11px] text-gray-500 mt-2 text-center flex items-center justify-center gap-1">
                <ShieldCheck size={12} className="text-emerald-500" /> Your coupon is available whether or not you subscribe.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
