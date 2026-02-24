import Link from 'next/link';
import styles from '../styles/Home.module.css';
import { Circle, Smartphone, Zap, Lock, BarChart2, Globe, Target, Timer, UserPlus, Wallet, TrendingUp, TrendingDown, ShieldCheck, FileText, Star, ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';

export default function Home() {
  const [openTerm, setOpenTerm] = useState(null);

  const terms = [
    {
      title: '1. Eligibility',
      body: 'You must be at least 18 years old and a legal resident of a jurisdiction where binary options trading is permitted. By registering, you confirm that you meet these requirements.',
    },
    {
      title: '2. Risk Disclosure',
      body: 'Binary options trading carries a high level of risk and may not be suitable for all investors. You may lose some or all of your invested capital. Only trade with funds you can afford to lose.',
    },
    {
      title: '3. Account Responsibility',
      body: 'You are solely responsible for maintaining the confidentiality of your account credentials. Any activity carried out under your account is your responsibility.',
    },
    {
      title: '4. Deposits & Withdrawals',
      body: 'All deposits are processed via M-Pesa. Withdrawals are subject to identity verification and may take 1–3 business days. BINATEX reserves the right to request KYC documents before processing withdrawals.',
    },
    {
      title: '5. Prohibited Activities',
      body: 'You may not use the platform for money laundering, fraud, or any illegal activity. Automated bots or scripts are strictly prohibited. Violation will result in immediate account suspension.',
    },
    {
      title: '6. Platform Availability',
      body: 'BINATEX does not guarantee uninterrupted access to the platform. We are not liable for losses caused by technical outages, market disruptions, or force majeure events.',
    },
    {
      title: '7. Changes to Terms',
      body: 'BINATEX reserves the right to update these terms at any time. Continued use of the platform after changes constitutes acceptance of the revised terms.',
    },
  ];

  const testimonials = [
    { name: 'James M.', location: 'Nairobi', rating: 5, text: 'I deposited via M-Pesa and was trading within 2 minutes. The payouts are fast and the charts are clean. Best trading app in Kenya.' },
    { name: 'Amina K.', location: 'Mombasa', rating: 5, text: 'I was skeptical at first but after my first withdrawal hit my M-Pesa in minutes, I was sold. BINATEX is the real deal.' },
    { name: 'Brian O.', location: 'Kisumu', rating: 4, text: 'The EUR/USD and crypto pairs are very accurate. I love the countdown timer feature — keeps me focused. Highly recommend.' },
    { name: 'Faith W.', location: 'Nakuru', rating: 5, text: 'Simple interface, great returns. I have been using BINATEX for 3 months and it has genuinely changed my financial life.' },
    { name: 'Daniel R.', location: 'Eldoret', rating: 4, text: 'Customer support is responsive and the platform never goes down during peak hours. Solid and reliable.' },
    { name: 'Grace N.', location: 'Thika', rating: 5, text: 'The M-Pesa STK Push is seamless — no copying of paybill numbers. Deposit and trade in under a minute.' },
  ];

  const tickers = [
    { pair: 'EUR/USD', price: '1.0842', change: '+0.12%', up: true },
    { pair: 'BTC/USD', price: '67,420', change: '+1.84%', up: true },
    { pair: 'GBP/USD', price: '1.2651', change: '-0.08%', up: false },
    { pair: 'ETH/USD', price: '3,512', change: '+2.10%', up: true },
    { pair: 'XAU/USD', price: '2,318', change: '-0.22%', up: false },
    { pair: 'USD/JPY', price: '154.32', change: '+0.05%', up: true },
    { pair: 'ADA/USD', price: '0.4821', change: '+3.40%', up: true },
    { pair: 'OIL/USD', price: '82.14', change: '-0.67%', up: false },
  ];

  return (
    <div className={styles.landing}>

      {/* HEADER */}
      <header className={styles.landingHeader}>
        <div className={styles.logoWrap}>
          <div className={styles.logoIcon}>B</div>
          <span className={styles.logoText}>BINATEX</span>
        </div>
        <div className={styles.headerActions}>
          <Link href="/login" className={styles.btnOutline}>Login</Link>
          <Link href="/register" className={styles.btnPrimary}>Get Started</Link>
        </div>
      </header>

      {/* LIVE TICKER */}
      <div className={styles.tickerWrap}>
        <div className={styles.tickerTrack}>
          {[...tickers, ...tickers].map((t, i) => (
            <div key={i} className={styles.tickerItem}>
              <span className={styles.tickerPair}>{t.pair}</span>
              <span className={styles.tickerPrice}>{t.price}</span>
              <span className={t.up ? styles.tickerUp : styles.tickerDown}>
                {t.up ? <TrendingUp size={12} /> : <TrendingDown size={12} />} {t.change}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* HERO */}
      <section className={styles.hero}>
        <div className={styles.heroGrid} />
        <div className={styles.heroContent}>
          <div className={styles.heroBadge}>
            <span className={styles.heroBadgeDot} />
            Live Binary Trading Platform
          </div>
          <h1 className={styles.heroTitle}>
            Trade Binary<br />
            <span className={styles.heroHighlight}>Options</span><br />
            Like a Pro
          </h1>
          <p className={styles.heroSub}>
            Deposit via M-Pesa. Trade currencies, crypto, and commodities.
            Win up to <strong>85%</strong> return in minutes.
          </p>
          <div className={styles.heroCta}>
            <Link href="/trade" className={styles.btnLarge}>
              <Circle size={14} fill="red" color="red" style={{ display: 'inline', marginRight: 6, verticalAlign: 'middle' }} /> View Live Markets
            </Link>
            <Link href="/register" className={styles.btnLargeOutline}>
              Create Free Account
            </Link>
          </div>
          <div className={styles.stats}>
            <div className={styles.statItem}>
              <div className={styles.statValue}>15K+</div>
              <div className={styles.statLabel}>Active Traders</div>
            </div>
            <div className={styles.statDivider} />
            <div className={styles.statItem}>
              <div className={styles.statValue}>85%</div>
              <div className={styles.statLabel}>Max Payout</div>
            </div>
            <div className={styles.statDivider} />
            <div className={styles.statItem}>
              <div className={styles.statValue}>50+</div>
              <div className={styles.statLabel}>Assets</div>
            </div>
          </div>
        </div>
        <div className={styles.heroVisual}>
          <div className={styles.tradingCard}>
            <div className={styles.tcHeader}>
              <span className={styles.tcSymbol}>EUR/USD</span>
              <span className={styles.tcPrice}>1.0842</span>
            </div>
            <div className={styles.tcChart}>
              {[40, 55, 45, 60, 50, 70, 65, 80, 72, 85].map((h, i) => (
                <div key={i} className={styles.tcBar} style={{ height: `${h}%`, opacity: 0.3 + i * 0.07 }} />
              ))}
            </div>
            <div className={styles.tcActions}>
              <div className={styles.tcBtn + ' ' + styles.tcBtnUp}>▲ UP 85%</div>
              <div className={styles.tcBtn + ' ' + styles.tcBtnDown}>▼ DOWN 85%</div>
            </div>
            <div className={styles.tcTimer}>
              <Timer size={14} style={{ display: 'inline', marginRight: 4, verticalAlign: 'middle' }} /> 00:45 remaining
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className={styles.howItWorks}>
        <h2 className={styles.sectionTitle}>How It Works</h2>
        <p className={styles.sectionSub}>Start trading in 3 simple steps</p>
        <div className={styles.stepsGrid}>
          {[
            { icon: <UserPlus size={28} />, step: '01', title: 'Create Account', desc: 'Sign up for free in under a minute. No paperwork, no hassle.' },
            { icon: <Wallet size={28} />, step: '02', title: 'Deposit via M-Pesa', desc: 'Fund your account instantly using M-Pesa STK Push. Minimum deposit is KES 100.' },
            { icon: <TrendingUp size={28} />, step: '03', title: 'Trade & Earn', desc: 'Pick an asset, set your amount, choose UP or DOWN, and earn up to 85% in minutes.' },
          ].map((s, i) => (
            <div key={i} className={styles.stepCard}>
              <div className={styles.stepNumber}>{s.step}</div>
              <div className={styles.stepIcon}>{s.icon}</div>
              <h3 className={styles.stepTitle}>{s.title}</h3>
              <p className={styles.stepDesc}>{s.desc}</p>
            </div>
          ))}
        </div>
        <div className={styles.stepsAction}>
          <Link href="/register" className={styles.btnLarge}>Start Trading Now</Link>
        </div>
      </section>

      {/* FEATURES */}
      <section className={styles.features}>
        <h2 className={styles.sectionTitle}>Why BINATEX?</h2>
        <div className={styles.featureGrid}>
          {[
            { icon: <Smartphone size={24} />, title: 'M-Pesa Deposits', desc: 'Deposit instantly via M-Pesa STK Push. No bank account needed.' },
            { icon: <Zap size={24} />, title: 'Instant Payouts', desc: 'Win and get credited to your wallet within seconds.' },
            { icon: <Lock size={24} />, title: 'Secure Platform', desc: 'Bank-level security with encrypted transactions.' },
            { icon: <BarChart2 size={24} />, title: 'Real-Time Charts', desc: 'Live market data with professional trading charts.' },
            { icon: <Globe size={24} />, title: '50+ Assets', desc: 'Forex, crypto, commodities, and indices.' },
            { icon: <Target size={24} />, title: 'High Returns', desc: 'Earn up to 85% profit on winning trades.' },
          ].map((f, i) => (
            <div key={i} className={styles.featureCard}>
              <div className={styles.featureIcon}>{f.icon}</div>
              <h3 className={styles.featureTitle}>{f.title}</h3>
              <p className={styles.featureDesc}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className={styles.testimonials}>
        <h2 className={styles.sectionTitle}>What Traders Say</h2>
        <p className={styles.sectionSub}>Real reviews from real BINATEX users across Kenya</p>
        <div className={styles.testimonialGrid}>
          {testimonials.map((t, i) => (
            <div key={i} className={styles.testimonialCard}>
              <div className={styles.testimonialStars}>
                {Array.from({ length: t.rating }).map((_, s) => (
                  <Star key={s} size={14} fill="gold" color="gold" />
                ))}
              </div>
              <p className={styles.testimonialText}>"{t.text}"</p>
              <div className={styles.testimonialAuthor}>
                <div className={styles.testimonialAvatar}>{t.name[0]}</div>
                <div>
                  <div className={styles.testimonialName}>{t.name}</div>
                  <div className={styles.testimonialLocation}>{t.location}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* TRUST BADGES */}
      <section className={styles.trustSection}>
        <div className={styles.trustGrid}>
          {[
            { icon: <ShieldCheck size={32} />, label: 'SSL Encrypted' },
            { icon: <Lock size={32} />, label: 'Secure Wallets' },
            { icon: <Zap size={32} />, label: 'Instant Settlements' },
            { icon: <FileText size={32} />, label: 'Transparent Terms' },
          ].map((b, i) => (
            <div key={i} className={styles.trustBadge}>
              <div className={styles.trustIcon}>{b.icon}</div>
              <span className={styles.trustLabel}>{b.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* TERMS & CONDITIONS */}
      <section className={styles.termsSection}>
        <h2 className={styles.sectionTitle}>Terms & Conditions</h2>
        <p className={styles.sectionSub}>Please read carefully before using BINATEX</p>
        <div className={styles.termsAccordion}>
          {terms.map((t, i) => (
            <div key={i} className={styles.termItem}>
              <button
                className={styles.termHeader}
                onClick={() => setOpenTerm(openTerm === i ? null : i)}
              >
                <span>{t.title}</span>
                {openTerm === i ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
              </button>
              {openTerm === i && (
                <div className={styles.termBody}>{t.body}</div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* CTA BANNER */}
      <section className={styles.ctaBanner}>
        <h2 className={styles.ctaTitle}>Ready to Start Earning?</h2>
        <p className={styles.ctaSub}>Join 15,000+ traders already profiting on BINATEX. Deposit as little as KES 100.</p>
        <div className={styles.ctaActions}>
          <Link href="/register" className={styles.btnLarge}>Create Free Account</Link>
          <Link href="/trade" className={styles.btnLargeOutline}>View Live Markets</Link>
        </div>
      </section>

      {/* FOOTER */}
      <footer className={styles.footer}>
        <div className={styles.footerTop}>
          <div className={styles.footerBrand}>
            <div className={styles.footerLogo}>BINATEX</div>
            <p className={styles.footerTagline}>Kenya's fastest binary options trading platform. Powered by M-Pesa.</p>
          </div>
          <div className={styles.footerLinks}>
            <div className={styles.footerLinkGroup}>
              <div className={styles.footerLinkTitle}>Platform</div>
              <Link href="/trade" className={styles.footerLink}>Live Markets</Link>
              <Link href="/register" className={styles.footerLink}>Register</Link>
              <Link href="/login" className={styles.footerLink}>Login</Link>
            </div>
            <div className={styles.footerLinkGroup}>
              <div className={styles.footerLinkTitle}>Legal</div>
              <a href="#terms" className={styles.footerLink} onClick={e => { e.preventDefault(); document.querySelector('.' + styles.termsSection)?.scrollIntoView({ behavior: 'smooth' }); }}>Terms & Conditions</a>
              <span className={styles.footerLink}>Privacy Policy</span>
              <span className={styles.footerLink}>Risk Disclosure</span>
            </div>
          </div>
        </div>
        <div className={styles.footerDivider} />
        <p className={styles.footerNote}>
          Binary options trading involves significant risk. Only trade with funds you can afford to lose.
        </p>
        <p style={{ color: 'var(--text-muted)', fontSize: '12px', marginTop: '8px' }}>
          © 2026 BINATEX. All rights reserved.
        </p>
        <p style={{ color: 'var(--text-muted)', fontSize: '12px', marginTop: '8px' }}>
          Developed by Richard Ngasike
        </p>
      </footer>
    </div>
  );
}