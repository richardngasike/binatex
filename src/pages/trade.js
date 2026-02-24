import { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import Header from '../components/Header';
import DepositModal from '../components/DepositModal';
import { useAuth } from '../lib/auth';
import { getAssets, placeTrade } from '../lib/api';
import styles from '../styles/Trade.module.css';

// ─── Constants ────────────────────────────────────────────────────────────────
const DURATIONS = [
  { label: '30s', value: 30 },
  { label: '1m',  value: 60 },
  { label: '2m',  value: 120 },
  { label: '5m',  value: 300 },
  { label: '15m', value: 900 },
  { label: '30m', value: 1800 },
];

const CHART_TYPES = [
  { id: 'candlestick', label: 'Candles', icon: '▐▌' },
  { id: 'line',        label: 'Line',    icon: '∿'  },
  { id: 'area',        label: 'Area',    icon: '◭'  },
  { id: 'bar',         label: 'OHLC',   icon: '┤'  },
];

const PAYOUT = 85;

const DEFAULT_ASSETS = [
  { id: '1',  symbol: 'EUR/USD',  name: 'Euro / US Dollar',        category: 'forex',       price: 1.0842  },
  { id: '2',  symbol: 'GBP/USD',  name: 'British Pound / Dollar',  category: 'forex',       price: 1.2673  },
  { id: '3',  symbol: 'USD/JPY',  name: 'Dollar / Japanese Yen',   category: 'forex',       price: 149.83  },
  { id: '4',  symbol: 'AUD/USD',  name: 'Australian Dollar / USD', category: 'forex',       price: 0.6521  },
  { id: '5',  symbol: 'USD/CHF',  name: 'Swiss Franc / USD',       category: 'forex',       price: 0.9012  },
  { id: '6',  symbol: 'BTC/USD',  name: 'Bitcoin / USD',           category: 'crypto',      price: 67420   },
  { id: '7',  symbol: 'ETH/USD',  name: 'Ethereum / USD',          category: 'crypto',      price: 3218    },
  { id: '8',  symbol: 'XRP/USD',  name: 'Ripple / USD',            category: 'crypto',      price: 0.542   },
  { id: '9',  symbol: 'GOLD',     name: 'Gold (XAUUSD)',           category: 'commodities', price: 2318    },
  { id: '10', symbol: 'OIL',      name: 'Crude Oil (WTI)',         category: 'commodities', price: 78.42   },
  { id: '11', symbol: 'SILVER',   name: 'Silver (XAGUSD)',         category: 'commodities', price: 27.5    },
  { id: '12', symbol: 'S&P500',   name: 'S&P 500 Index',           category: 'indices',     price: 5124    },
  { id: '13', symbol: 'NASDAQ',   name: 'NASDAQ 100',              category: 'indices',     price: 18200   },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────
function generateCandles(basePrice, count = 80) {
  let price = basePrice * (1 + (Math.random() - 0.5) * 0.005);
  const now = Date.now();
  return Array.from({ length: count }, (_, i) => {
    const vol    = basePrice > 10000 ? 0.004 : basePrice > 100 ? 0.003 : basePrice > 1 ? 0.002 : 0.001;
    const change = (Math.random() - 0.48) * basePrice * vol;
    const open   = price;
    const close  = price + change;
    const high   = Math.max(open, close) + Math.random() * basePrice * 0.0006;
    const low    = Math.min(open, close) - Math.random() * basePrice * 0.0006;
    price = close;
    return { time: now - (count - i) * 60000, open, close, high, low, bullish: close >= open };
  });
}

function formatPrice(p) {
  if (p == null) return '—';
  if (p >= 10000) return p.toFixed(0);
  if (p >= 100)   return p.toFixed(2);
  return p.toFixed(4);
}

function formatAxisTime(ts, zoom) {
  const d = new Date(ts);
  const h = String(d.getHours()).padStart(2, '0');
  const m = String(d.getMinutes()).padStart(2, '0');
  const s = String(d.getSeconds()).padStart(2, '0');
  if (zoom > 3)  return `${h}:${m}:${s}`;
  if (zoom > 0.5) return `${h}:${m}`;
  return d.toLocaleDateString('en-KE', { month: 'short', day: 'numeric' });
}

// ─── Sign-in Gate ─────────────────────────────────────────────────────────────
function SignInGate({ onClose }) {
  return (
    <div className={styles.gateOverlay} onClick={e => e.target === e.currentTarget && onClose()}>
      <div className={styles.gateModal}>
        <button className={styles.gateClose} onClick={onClose}>✕</button>
        <div className={styles.gateIcon}>🔐</div>
        <h2 className={styles.gateTitle}>Ready to Trade?</h2>
        <p className={styles.gateSub}>
          You're watching <strong>live market data</strong>.<br />
          Create a free account or sign in to place real trades.
        </p>
        <div className={styles.gatePerks}>
          <div className={styles.gatePerk}><span>✅</span> Deposit via M-Pesa instantly</div>
          <div className={styles.gatePerk}><span>✅</span> Trade 13+ assets 24/7</div>
          <div className={styles.gatePerk}><span>✅</span> Win up to 85% payout per trade</div>
        </div>
        <div className={styles.gateActions}>
          <Link href="/register" className={styles.gateBtnPrimary}>🚀 Create Free Account</Link>
          <Link href="/login"    className={styles.gateBtnOutline}>Sign In</Link>
        </div>
        <p className={styles.gateDisclaimer}>Free to join · No hidden fees · M-Pesa supported</p>
      </div>
    </div>
  );
}

// ─── Chart Canvas ─────────────────────────────────────────────────────────────
function TradingChart({ candles, chartType, currentPrice }) {
  const canvasRef  = useRef(null);
  const wrapRef    = useRef(null);
  const offsetRef  = useRef(0);
  const zoomRef    = useRef(1.0);
  const isDragging = useRef(false);
  const dragStart  = useRef({ x: 0, offset: 0 });
  const touchDist  = useRef(null);
  const [, forceUpdate] = useState(0);
  const BASE_VISIBLE = 60;

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    const wrap   = wrapRef.current;
    if (!canvas || !wrap || candles.length < 2) return;

    const W = wrap.clientWidth  || 800;
    const H = wrap.clientHeight || 380;
    canvas.width  = W;
    canvas.height = H;

    const ctx      = canvas.getContext('2d');
    const PAD_R    = 75;   // price axis width
    const PAD_B    = 30;   // time axis height
    const PAD_T    = 10;
    const chartW   = W - PAD_R;
    const chartH   = H - PAD_B - PAD_T;

    ctx.clearRect(0, 0, W, H);

    // Background
    ctx.fillStyle = '#050b14';
    ctx.fillRect(0, 0, W, H);

    const zoom    = zoomRef.current;
    const visible = Math.max(8, Math.round(BASE_VISIBLE / zoom));
    const maxOff  = Math.max(0, candles.length - visible);
    offsetRef.current = Math.min(offsetRef.current, maxOff);

    const startIdx = Math.max(0, candles.length - visible - offsetRef.current);
    const endIdx   = Math.min(candles.length, startIdx + visible);
    const slice    = candles.slice(startIdx, endIdx);
    if (slice.length < 2) return;

    // Price range
    const allPx = slice.flatMap(c => [c.high, c.low]);
    const rawLo = Math.min(...allPx);
    const rawHi = Math.max(...allPx);
    const pad   = (rawHi - rawLo) * 0.12 || rawLo * 0.002 || 0.001;
    const lo    = rawLo - pad;
    const hi    = rawHi + pad;
    const toY   = p => PAD_T + chartH - ((p - lo) / (hi - lo)) * chartH;

    // ── Horizontal grid + price labels ──
    const rows = 6;
    for (let i = 0; i <= rows; i++) {
      const y  = PAD_T + (chartH / rows) * i;
      const pv = hi - (i / rows) * (hi - lo);

      ctx.strokeStyle = 'rgba(26,45,74,0.55)';
      ctx.lineWidth   = 1;
      ctx.setLineDash([4, 5]);
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(chartW, y); ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle  = '#3d5a7a';
      ctx.font       = '10px monospace';
      ctx.textAlign  = 'left';
      ctx.fillText(formatPrice(pv), chartW + 5, y + 3);
    }

    // ── Vertical grid + time axis labels ──
    const timeStep = Math.max(1, Math.floor(slice.length / 7));
    const barW     = chartW / slice.length;
    slice.forEach((c, i) => {
      if (i % timeStep !== 0) return;
      const x = i * barW + barW / 2;

      ctx.strokeStyle = 'rgba(26,45,74,0.35)';
      ctx.lineWidth   = 1;
      ctx.setLineDash([3, 6]);
      ctx.beginPath(); ctx.moveTo(x, PAD_T); ctx.lineTo(x, PAD_T + chartH); ctx.stroke();
      ctx.setLineDash([]);

      const label = formatAxisTime(c.time, zoom);
      ctx.fillStyle  = '#3d5a7a';
      ctx.font       = '10px monospace';
      ctx.textAlign  = 'center';
      ctx.fillText(label, x, H - 6);
    });

    // ── Draw candles / bars / line / area ──
    if (chartType === 'candlestick') {
      slice.forEach((c, i) => {
        const cx    = i * barW + barW / 2;
        const oY    = toY(c.open);
        const clY   = toY(c.close);
        const hiY   = toY(c.high);
        const loY   = toY(c.low);
        const color = c.bullish ? '#00d68f' : '#ff3860';
        const bw    = Math.max(2, barW * 0.65);
        const bodyT = Math.min(oY, clY);
        const bodyH = Math.max(1, Math.abs(oY - clY));

        ctx.strokeStyle = color;
        ctx.lineWidth   = 1;
        ctx.beginPath(); ctx.moveTo(cx, hiY); ctx.lineTo(cx, loY); ctx.stroke();

        ctx.fillStyle = c.bullish ? 'rgba(0,214,143,0.88)' : 'rgba(255,56,96,0.88)';
        ctx.fillRect(cx - bw / 2, bodyT, bw, bodyH);
        ctx.strokeStyle = color; ctx.lineWidth = 0.5;
        ctx.strokeRect(cx - bw / 2, bodyT, bw, bodyH);
      });

    } else if (chartType === 'bar') {
      slice.forEach((c, i) => {
        const cx    = i * barW + barW / 2;
        const oY    = toY(c.open);
        const clY   = toY(c.close);
        const hiY   = toY(c.high);
        const loY   = toY(c.low);
        const color = c.bullish ? '#00d68f' : '#ff3860';
        const tick  = Math.max(2, barW * 0.28);

        ctx.strokeStyle = color;
        ctx.lineWidth   = 1.5;
        ctx.beginPath(); ctx.moveTo(cx, hiY); ctx.lineTo(cx, loY); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(cx - tick, oY);  ctx.lineTo(cx, oY);  ctx.stroke();
        ctx.beginPath(); ctx.moveTo(cx, clY); ctx.lineTo(cx + tick, clY); ctx.stroke();
      });

    } else if (chartType === 'line') {
      ctx.beginPath();
      slice.forEach((c, i) => {
        const x = i * barW + barW / 2;
        const y = toY(c.close);
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      });
      ctx.strokeStyle = '#00a8ff';
      ctx.lineWidth   = 2;
      ctx.lineJoin    = 'round';
      ctx.stroke();

      if (barW > 7) {
        slice.forEach((c, i) => {
          ctx.beginPath();
          ctx.arc(i * barW + barW / 2, toY(c.close), 2.5, 0, Math.PI * 2);
          ctx.fillStyle = '#00a8ff';
          ctx.fill();
        });
      }

    } else if (chartType === 'area') {
      const firstX = barW / 2;
      const lastX  = (slice.length - 1) * barW + barW / 2;

      ctx.beginPath();
      slice.forEach((c, i) => { const x = i*barW+barW/2; const y = toY(c.close); i===0?ctx.moveTo(x,y):ctx.lineTo(x,y); });
      ctx.lineTo(lastX, PAD_T + chartH);
      ctx.lineTo(firstX, PAD_T + chartH);
      ctx.closePath();
      const grad = ctx.createLinearGradient(0, PAD_T, 0, PAD_T + chartH);
      grad.addColorStop(0,   'rgba(0,168,255,0.38)');
      grad.addColorStop(0.7, 'rgba(0,168,255,0.08)');
      grad.addColorStop(1,   'rgba(0,168,255,0.01)');
      ctx.fillStyle = grad;
      ctx.fill();

      ctx.beginPath();
      slice.forEach((c, i) => { const x = i*barW+barW/2; const y = toY(c.close); i===0?ctx.moveTo(x,y):ctx.lineTo(x,y); });
      ctx.strokeStyle = '#00a8ff';
      ctx.lineWidth   = 2;
      ctx.lineJoin    = 'round';
      ctx.stroke();
    }

    // ── Current price dashed line + label ──
    if (currentPrice != null) {
      const py = toY(currentPrice);
      if (py > PAD_T && py < PAD_T + chartH) {
        ctx.strokeStyle = 'rgba(0,168,255,0.75)';
        ctx.lineWidth   = 1;
        ctx.setLineDash([6, 4]);
        ctx.beginPath(); ctx.moveTo(0, py); ctx.lineTo(chartW, py); ctx.stroke();
        ctx.setLineDash([]);

        const tag  = formatPrice(currentPrice);
        const tW   = ctx.measureText(tag).width + 14;
        ctx.fillStyle = '#00a8ff';
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(chartW + 2, py - 9, tW, 18, 3);
        else ctx.rect(chartW + 2, py - 9, tW, 18);
        ctx.fill();
        ctx.fillStyle  = '#fff';
        ctx.font       = 'bold 10px monospace';
        ctx.textAlign  = 'left';
        ctx.fillText(tag, chartW + 8, py + 4);
      }
    }

    // ── Axis border lines ──
    ctx.strokeStyle = 'rgba(26,45,74,0.9)';
    ctx.lineWidth   = 1;
    ctx.setLineDash([]);
    ctx.beginPath(); ctx.moveTo(0, PAD_T + chartH); ctx.lineTo(W, PAD_T + chartH); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(chartW, 0);         ctx.lineTo(chartW, PAD_T + chartH); ctx.stroke();

    // ── Scroll thumb ──
    if (offsetRef.current > 0 && maxOff > 0) {
      const frac   = offsetRef.current / maxOff;
      const thumbW = Math.max(40, chartW * (visible / candles.length));
      const thumbX = (chartW - thumbW) * (1 - frac);
      ctx.fillStyle = 'rgba(0,168,255,0.22)';
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(thumbX, PAD_T + chartH + 3, thumbW, 5, 2);
      else ctx.rect(thumbX, PAD_T + chartH + 3, thumbW, 5);
      ctx.fill();
    }

  }, [candles, chartType, currentPrice]);

  useEffect(() => { draw(); }, [draw]);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const ro = new ResizeObserver(() => draw());
    ro.observe(wrap);
    return () => ro.disconnect();
  }, [draw]);

  // Wheel zoom
  const onWheel = useCallback(e => {
    e.preventDefault();
    const f = e.deltaY > 0 ? 0.88 : 1.14;
    zoomRef.current = Math.min(10, Math.max(0.15, zoomRef.current * f));
    forceUpdate(v => v + 1);
  }, []);

  // Mouse drag scroll
  const onMouseDown = useCallback(e => {
    isDragging.current = true;
    dragStart.current  = { x: e.clientX, offset: offsetRef.current };
    e.currentTarget.style.cursor = 'grabbing';
  }, []);

  const onMouseMove = useCallback(e => {
    if (!isDragging.current) return;
    const visible = Math.round(BASE_VISIBLE / zoomRef.current);
    const pxBar   = (canvasRef.current?.width - 75) / Math.max(1, visible);
    const delta   = Math.round((dragStart.current.x - e.clientX) / pxBar);
    const max     = Math.max(0, candles.length - visible);
    offsetRef.current = Math.min(max, Math.max(0, dragStart.current.offset + delta));
    forceUpdate(v => v + 1);
  }, [candles.length]);

  const onMouseUp = useCallback(e => {
    isDragging.current = false;
    if (e.currentTarget) e.currentTarget.style.cursor = 'crosshair';
  }, []);

  // Touch pinch + swipe
  const onTouchStart = useCallback(e => {
    if (e.touches.length === 2) {
      touchDist.current = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
    } else {
      isDragging.current = true;
      dragStart.current  = { x: e.touches[0].clientX, offset: offsetRef.current };
    }
  }, []);

  const onTouchMove = useCallback(e => {
    e.preventDefault();
    if (e.touches.length === 2 && touchDist.current) {
      const d = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      zoomRef.current   = Math.min(10, Math.max(0.15, zoomRef.current * (d / touchDist.current)));
      touchDist.current = d;
      forceUpdate(v => v + 1);
    } else if (e.touches.length === 1 && isDragging.current) {
      const visible = Math.round(BASE_VISIBLE / zoomRef.current);
      const pxBar   = (canvasRef.current?.width - 75) / Math.max(1, visible);
      const delta   = Math.round((dragStart.current.x - e.touches[0].clientX) / pxBar);
      const max     = Math.max(0, candles.length - visible);
      offsetRef.current = Math.min(max, Math.max(0, dragStart.current.offset + delta));
      forceUpdate(v => v + 1);
    }
  }, [candles.length]);

  const onTouchEnd = useCallback(() => {
    isDragging.current = false;
    touchDist.current  = null;
  }, []);

  return (
    <div
      ref={wrapRef}
      className={styles.canvasWrap}
      onWheel={onWheel}
      onMouseDown={onMouseDown}
      onMouseMove={onMouseMove}
      onMouseUp={onMouseUp}
      onMouseLeave={onMouseUp}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
    >
      <canvas ref={canvasRef} className={styles.chartCanvas} />
      <div className={styles.chartHints}>
        <span title="Use mouse wheel to zoom">🖱 Zoom</span>
        <span title="Click and drag to pan">✋ Pan</span>
        <span title="Pinch on touchscreen">📱 Pinch</span>
      </div>
    </div>
  );
}

// ─── Main Trade Page ──────────────────────────────────────────────────────────
export default function TradePage() {
  const { user, balance, loading, refreshBalance, logout } = useAuth();
  const isGuest = !loading && !user;

  const [showDeposit,   setShowDeposit]   = useState(false);
  const [showGate,      setShowGate]      = useState(false);
  const [assets,        setAssets]        = useState(DEFAULT_ASSETS);
  const [selectedAsset, setSelectedAsset] = useState(DEFAULT_ASSETS[0]);
  const [amount,        setAmount]        = useState('100');
  const [duration,      setDuration]      = useState(60);
  const [candles,       setCandles]       = useState([]);
  const [currentPrice,  setCurrentPrice]  = useState(null);
  const [priceChange,   setPriceChange]   = useState(0);
  const [tradeLoading,  setTradeLoading]  = useState(false);
  const [tradeResult,   setTradeResult]   = useState(null);
  const [category,      setCategory]      = useState('forex');
  const [chartType,     setChartType]     = useState('candlestick');
  const [countdown,     setCountdown]     = useState(null);

  const loadAssets = useCallback(async () => {
    try {
      const res  = await getAssets();
      const list = res.data.assets || [];
      if (list.length > 0) { setAssets(list); setSelectedAsset(list[0]); }
    } catch {}
  }, []);

  useEffect(() => { if (user) loadAssets(); }, [user, loadAssets]);

  useEffect(() => {
    if (!selectedAsset) return;
    const base    = selectedAsset.price || selectedAsset.base_price || 1;
    const initial = generateCandles(base, 80);
    setCandles(initial);
    setCurrentPrice(initial[initial.length - 1].close);
  }, [selectedAsset]);

  useEffect(() => {
    if (!selectedAsset) return;
    const base = selectedAsset.price || selectedAsset.base_price || 1;
    const vol  = base > 10000 ? 0.004 : base > 100 ? 0.003 : base > 1 ? 0.002 : 0.001;

    const iv = setInterval(() => {
      setCandles(prev => {
        if (!prev.length) return prev;
        const last     = prev[prev.length - 1];
        const change   = (Math.random() - 0.48) * base * vol;
        const newClose = last.close + change;
        setPriceChange(change);
        setCurrentPrice(newClose);
        return [...prev.slice(-120), {
          time:    Date.now(),
          open:    last.close,
          close:   newClose,
          high:    Math.max(last.close, newClose) + Math.random() * base * 0.0004,
          low:     Math.min(last.close, newClose) - Math.random() * base * 0.0004,
          bullish: newClose >= last.close,
        }];
      });
    }, 1200);

    return () => clearInterval(iv);
  }, [selectedAsset]);

  useEffect(() => {
    if (countdown == null || countdown <= 0) { setCountdown(null); return; }
    const t = setTimeout(() => setCountdown(c => c - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown]);

  const handleTradeClick = dir => {
    if (isGuest) { setShowGate(true); return; }
    handleTrade(dir);
  };

  const handleTrade = async dir => {
    const amt = Number(amount);
    if (!amt || amt < 10)      return alert('Minimum trade is KES 10');
    if (amt > Number(balance)) return alert('Insufficient balance. Deposit first.');
    if (!selectedAsset)        return;

    setTradeLoading(true);
    setTradeResult(null);
    try {
      const res   = await placeTrade({ asset: selectedAsset.symbol, amount: amt, direction: dir, duration, entry_price: currentPrice });
      const trade = res.data.trade;
      setTradeResult({ type: 'placed', trade, direction: dir });
      setCountdown(duration);
      refreshBalance();
      setTimeout(() => { refreshBalance(); setTradeResult(null); }, duration * 1000 + 2500);
    } catch (err) {
      alert(err.response?.data?.message || 'Trade failed. Please try again.');
    } finally {
      setTradeLoading(false);
    }
  };

  const filteredAssets = assets.filter(a => !category || a.category === category);
  const categories     = ['forex', 'crypto', 'commodities', 'indices'];
  const pctChange      = currentPrice ? Math.abs((priceChange / currentPrice) * 100) : 0;

  return (
    <>
      <Header
        user={user}
        balance={balance}
        onDeposit={() => isGuest ? setShowGate(true) : setShowDeposit(true)}
        onLogout={logout}
      />

      {isGuest && (
        <div className={styles.demoBanner}>
          <span className={styles.demoBannerDot} />
          <span>
            Viewing <strong>live market data</strong> in demo mode. —
            <Link href="/register" className={styles.demoBannerLink}> Create free account</Link> or
            <Link href="/login"    className={styles.demoBannerLink}> sign in</Link> to trade.
          </span>
        </div>
      )}

      <div style={{ paddingTop: isGuest ? '112px' : '90px' }}>
        <div className={styles.tradeLayout}>

          {/* Asset Panel */}
          <div className={styles.assetPanel}>
            <div className={styles.panelHeader}>Assets</div>
            <div className={styles.categoryTabs}>
              {categories.map(c => (
                <button
                  key={c}
                  className={`${styles.catTab} ${category === c ? styles.catTabActive : ''}`}
                  onClick={() => setCategory(c)}
                >
                  {c.charAt(0).toUpperCase() + c.slice(1)}
                </button>
              ))}
            </div>
            <div className={styles.assetList}>
              {(filteredAssets.length > 0 ? filteredAssets : assets).map(asset => (
                <div
                  key={asset.id}
                  className={`${styles.assetItem} ${selectedAsset?.id === asset.id ? styles.assetItemActive : ''}`}
                  onClick={() => setSelectedAsset(asset)}
                >
                  <div>
                    <div className={styles.assetSymbol}>{asset.symbol}</div>
                    <div className={styles.assetName}>{asset.name}</div>
                  </div>
                  <div className={styles.assetPayout}>{PAYOUT}%</div>
                </div>
              ))}
            </div>
          </div>

          {/* Chart Panel */}
          <div className={styles.chartPanel}>
            <div className={styles.chartHeader}>
              <div className={styles.chartAssetInfo}>
                <span className={styles.chartSymbol}>{selectedAsset?.symbol}</span>
                <span className={`${styles.chartPrice} ${priceChange >= 0 ? 'text-green' : 'text-red'}`}>
                  {formatPrice(currentPrice)}
                </span>
                <span className={`badge ${priceChange >= 0 ? 'badge-up' : 'badge-down'}`}>
                  {priceChange >= 0 ? '▲' : '▼'} {pctChange.toFixed(3)}%
                </span>
                {isGuest && <span className={styles.demoTag}>DEMO</span>}
              </div>

              <div className={styles.chartControls}>
                <div className={styles.chartTypeSwitcher}>
                  {CHART_TYPES.map(ct => (
                    <button
                      key={ct.id}
                      title={ct.label}
                      className={`${styles.chartTypeBtn} ${chartType === ct.id ? styles.chartTypeBtnActive : ''}`}
                      onClick={() => setChartType(ct.id)}
                    >
                      <span className={styles.chartTypeIcon}>{ct.icon}</span>
                      <span className={styles.chartTypeLabel}>{ct.label}</span>
                    </button>
                  ))}
                </div>
                <div className={styles.chartInfo}>
                  Payout: <strong className="text-green">{PAYOUT}%</strong>
                </div>
              </div>
            </div>

            <TradingChart candles={candles} chartType={chartType} currentPrice={currentPrice} />

            {tradeResult && (
              <div
                className={`alert ${tradeResult.type === 'placed' ? 'alert-info' : tradeResult.type === 'win' ? 'alert-success' : 'alert-error'}`}
                style={{ margin: '0 16px 10px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '10px' }}
              >
                {tradeResult.type === 'placed' && (
                  <>
                    ✅ Trade placed — <strong>{tradeResult.direction.toUpperCase()}</strong> on {selectedAsset?.symbol}
                    {countdown != null && <span className={styles.countdownBadge}>⏱ {countdown}s</span>}
                  </>
                )}
                {tradeResult.type === 'win'  && `🎉 You WON! +KES ${tradeResult.profit}`}
                {tradeResult.type === 'loss' && `❌ You lost KES ${tradeResult.amount}`}
              </div>
            )}
          </div>

          {/* Trade Panel */}
          <div className={styles.tradePanel}>
            <div className={styles.panelHeader}>
              Place Trade
              {isGuest && <span className={styles.panelGuestTag}>Demo</span>}
            </div>

            <div className={styles.tradePanelBody}>
              <div className={styles.balanceRow}>
                <span className={styles.balanceLabel}>Balance</span>
                {isGuest
                  ? <span className={styles.balanceBlurred}>KES ••••••</span>
                  : <span className={`${styles.balanceVal} text-green`}>
                      KES {Number(balance).toLocaleString('en-KE', { minimumFractionDigits: 2 })}
                    </span>
                }
              </div>

              <div className="form-group">
                <label className="form-label">Investment (KES)</label>
                <input
                  type="number"
                  className="form-input"
                  value={amount}
                  onChange={e => setAmount(e.target.value)}
                  min="10"
                  placeholder="Enter amount"
                />
              </div>

              <div className={styles.quickAmounts}>
                {[50, 100, 200, 500, 1000].map(a => (
                  <button
                    key={a}
                    className={`${styles.qBtn} ${amount === String(a) ? styles.qBtnActive : ''}`}
                    onClick={() => setAmount(String(a))}
                  >{a}</button>
                ))}
              </div>

              <div className="form-group" style={{ marginTop: '12px' }}>
                <label className="form-label">Duration</label>
                <div className={styles.durationGrid}>
                  {DURATIONS.map(d => (
                    <button
                      key={d.value}
                      className={`${styles.durBtn} ${duration === d.value ? styles.durBtnActive : ''}`}
                      onClick={() => setDuration(d.value)}
                    >{d.label}</button>
                  ))}
                </div>
              </div>

              {countdown != null && (
                <div className={styles.activeCountdown}>
                  <div className={styles.countdownLabel}>Trade expires in</div>
                  <div className={styles.countdownTimer}>{countdown}s</div>
                  <div className={styles.countdownBar}>
                    <div
                      className={styles.countdownFill}
                      style={{ width: `${(countdown / duration) * 100}%` }}
                    />
                  </div>
                </div>
              )}

              <div className={styles.payoutPreview}>
                <div className={styles.ppRow}>
                  <span>Investment</span>
                  <span>KES {Number(amount || 0).toLocaleString()}</span>
                </div>
                <div className={styles.ppRow}>
                  <span>Profit ({PAYOUT}%)</span>
                  <span className="text-green">
                    +KES {(Number(amount || 0) * PAYOUT / 100).toLocaleString('en-KE', { minimumFractionDigits: 0 })}
                  </span>
                </div>
                <div className={`${styles.ppRow} ${styles.ppTotal}`}>
                  <span>If WIN</span>
                  <span className="text-green">
                    KES {(Number(amount || 0) * (1 + PAYOUT / 100)).toLocaleString('en-KE', { minimumFractionDigits: 0 })}
                  </span>
                </div>
              </div>

              <div className={styles.tradeButtons}>
                <button
                  className={`${styles.tradeBtn} ${styles.tradeBtnUp} ${isGuest ? styles.tradeBtnGuest : ''}`}
                  onClick={() => handleTradeClick('up')}
                  disabled={tradeLoading || (!isGuest && countdown != null)}
                >
                  {tradeLoading ? <span className="spinner" /> : <span className={styles.tradeBtnArrow}>▲</span>}
                  <span className={styles.tradeBtnLabel}>UP</span>
                  <small>{PAYOUT}%</small>
                </button>
                <button
                  className={`${styles.tradeBtn} ${styles.tradeBtnDown} ${isGuest ? styles.tradeBtnGuest : ''}`}
                  onClick={() => handleTradeClick('down')}
                  disabled={tradeLoading || (!isGuest && countdown != null)}
                >
                  {tradeLoading ? <span className="spinner" /> : <span className={styles.tradeBtnArrow}>▼</span>}
                  <span className={styles.tradeBtnLabel}>DOWN</span>
                  <small>{PAYOUT}%</small>
                </button>
              </div>

              {isGuest && (
                <div className={styles.guestCta}>
                  <div className={styles.guestCtaIcon}>🔒</div>
                  <p>Sign in to place real trades</p>
                  <div style={{ display: 'flex', gap: '8px', marginTop: '10px' }}>
                    <Link href="/register" className={styles.guestCtaBtnPrimary}>Register</Link>
                    <Link href="/login"    className={styles.guestCtaBtnOutline}>Sign In</Link>
                  </div>
                </div>
              )}

              <div className={styles.tradeNote}>
                Binary options involve significant risk. Only trade what you can afford to lose.
              </div>
            </div>
          </div>

        </div>
      </div>

      {showGate    && <SignInGate onClose={() => setShowGate(false)} />}
      {showDeposit && <DepositModal onClose={() => setShowDeposit(false)} onSuccess={refreshBalance} />}
    </>
  );
}
