import { Link } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import styles from './Home.module.css';

/* ── Animated counter hook ──────────────────────────────────────────────── */
function useCounter(target, duration = 1800, start = false) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!start) return;
    let startTime = null;
    const numeric = parseFloat(target.replace(/[^0-9.]/g, ''));
    const step = (ts) => {
      if (!startTime) startTime = ts;
      const progress = Math.min((ts - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setVal(eased * numeric);
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [start]);
  return val;
}

/* ── Animated Grid Background ────────────────────────────────────────────── */
function GridBackground() {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let raf;
    const resize = () => { canvas.width = canvas.offsetWidth; canvas.height = canvas.offsetHeight; };
    resize();
    window.addEventListener('resize', resize);

    const nodes = Array.from({ length: 28 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3,
      r: Math.random() * 2 + 1,
    }));

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      nodes.forEach(n => {
        n.x += n.vx; n.y += n.vy;
        if (n.x < 0 || n.x > canvas.width) n.vx *= -1;
        if (n.y < 0 || n.y > canvas.height) n.vy *= -1;
      });
      // connections
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x, dy = nodes[i].y - nodes[j].y;
          const dist = Math.sqrt(dx*dx + dy*dy);
          if (dist < 160) {
            const alpha = (1 - dist/160) * 0.18;
            ctx.beginPath();
            ctx.strokeStyle = `rgba(99,102,241,${alpha})`;
            ctx.lineWidth = 1;
            ctx.moveTo(nodes[i].x, nodes[i].y);
            ctx.lineTo(nodes[j].x, nodes[j].y);
            ctx.stroke();
          }
        }
      }
      // nodes
      nodes.forEach(n => {
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI*2);
        ctx.fillStyle = 'rgba(99,102,241,0.5)';
        ctx.fill();
      });
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); };
  }, []);
  return <canvas ref={canvasRef} className={styles.canvas} />;
}

/* ── Stat card with animated counter ────────────────────────────────────── */
const stats = [
  { value: '2.3', prefix: '$', suffix: 'B+', label: 'Total Value Locked', sub: 'in Arbitrum ecosystem' },
  { value: '100', prefix: '', suffix: '×', label: 'Lower Gas Costs', sub: 'vs Ethereum mainnet' },
  { value: '40000', prefix: '', suffix: '+', label: 'TPS Capacity', sub: 'Arbitrum throughput' },
  { value: '500', prefix: '', suffix: 'M+', label: 'Transactions', sub: 'processed to date' },
];

function StatCard({ stat, animate }) {
  const num = useCounter(stat.value, 1600, animate);
  const display = parseFloat(stat.value) >= 1000
    ? Math.round(num).toLocaleString()
    : num.toFixed(stat.value.includes('.') ? 1 : 0);
  return (
    <div className={styles.statCard}>
      <span className={styles.statValue}>
        {stat.prefix}{display}{stat.suffix}
      </span>
      <span className={styles.statLabel}>{stat.label}</span>
      <span className={styles.statSub}>{stat.sub}</span>
    </div>
  );
}

/* ── Feature data ─────────────────────────────────────────────────────────── */
const features = [
  { icon: '⚡', grad: 'cyan', badge: 'Speed', title: 'Near-Instant Finality', desc: 'Transactions settle in under 1 second — orders of magnitude faster than Ethereum L1 at 12-second block times.' },
  { icon: '💸', grad: 'purple', badge: 'Cost', title: 'Dramatically Lower Fees', desc: 'Gas costs 10–100× cheaper than mainnet. Complex DeFi interactions that cost $40 on L1 cost mere cents.' },
  { icon: '🔒', grad: 'blue', badge: 'Security', title: 'Ethereum-Level Security', desc: 'Inherits full Ethereum security through Optimistic Rollups. Every transaction is anchored on L1.' },
  { icon: '🔗', grad: 'violet', badge: 'EVM', title: 'Full EVM Compatibility', desc: 'Deploy any Solidity contract without changes. Same opcodes as Ethereum — zero learning curve.' },
];

/* ── How it works steps ───────────────────────────────────────────────────── */
const steps = [
  { num: '01', title: 'Transactions happen off-chain', desc: 'Users send transactions to Arbitrum\'s sequencer, which orders and executes them locally — never touching L1 for every tx.' },
  { num: '02', title: 'Batches posted to Ethereum', desc: 'The sequencer bundles thousands of L2 transactions and posts compressed data to an Ethereum smart contract as calldata.' },
  { num: '03', title: 'Fraud proofs keep it honest', desc: 'Anyone can challenge fraudulent state transitions during the 7-day window. If proven, the sequencer is slashed.' },
];

/* ── Main component ───────────────────────────────────────────────────────── */
export default function Home() {
  const statsRef = useRef(null);
  const [statsVisible, setStatsVisible] = useState(false);

  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setStatsVisible(true); }, { threshold: 0.3 });
    if (statsRef.current) obs.observe(statsRef.current);
    return () => obs.disconnect();
  }, []);

  return (
    <div className={styles.page}>

      {/* ── Hero ── */}
      <section className={styles.hero}>
        <GridBackground />
        <div className={styles.heroBg} />
        <div className={styles.heroOrb1} />
        <div className={styles.heroOrb2} />

        <div className={`container ${styles.heroContent}`}>
          <div className={styles.heroPill}>
            <span className={styles.heroPillDot} />
            Arbitrum Layer 2 · Powered by Optimistic Rollups
          </div>

          <h1 className={styles.heroTitle}>
            Ethereum at the<br />
            <span className={`${styles.heroGrad}`}>Speed of Web3</span>
          </h1>

          <p className={styles.heroSub}>
            Arbitrum brings Ethereum's security to a high-throughput Layer 2 — enabling DeFi, NFTs, and on-chain apps
            that are fast enough, cheap enough, and ready for real users.
          </p>

          <div className={styles.heroCtas}>
            <Link to="/concepts" className="btn-primary">
              Explore Concepts
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </Link>
            <Link to="/simulator" className="btn-secondary">Try Block Simulator</Link>
          </div>

          {/* Mini stats row */}
          <div className={styles.heroMiniStats}>
            {['40,000+ TPS', '$2.3B TVL', '10–100× Cheaper', '500M+ Txns'].map(s => (
              <div key={s} className={styles.heroMiniStat}>
                <span className={styles.heroMiniDot} />
                {s}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Why Layer 2 ── */}
      <section className={`section ${styles.whySection}`}>
        <div className="container">
          <div className={styles.whyGrid}>
            <div className={styles.whyContent}>
              <p className="section-label">The Problem</p>
              <h2 className="section-title">Why Ethereum Needed Layer 2</h2>
              <p className={styles.bodyText}>
                Ethereum mainnet processes roughly <strong>15 transactions per second</strong>. During peak demand, gas fees spike to $50–$200 per transaction, pricing out everyday users and making micro-transactions economically impossible.
              </p>
              <p className={styles.bodyText}>
                This isn't a bug — it's an intentional tradeoff. Ethereum prioritizes decentralization and security over throughput. Layer 2 solutions like Arbitrum solve scalability without compromising those foundations.
              </p>
              <div className={styles.whyTags}>
                {['Scalability Trilemma', 'Gas Crisis', 'Rollup Solution'].map(t => (
                  <span key={t} className={styles.tag}>{t}</span>
                ))}
              </div>
            </div>

            <div className={styles.comparisonCard}>
              <div className={styles.comparisonRow}>
                <div className={styles.compSide}>
                  <div className={styles.compIcon} style={{background:'rgba(239,68,68,0.1)',color:'#f87171'}}>Ξ</div>
                  <span className={styles.compNet}>Ethereum L1</span>
                  <span className={styles.compBad}>~15 TPS</span>
                  <span className={styles.compSub}>$50–$200 gas fees</span>
                </div>
                <div className={styles.compArrow}>
                  <div className={styles.compArrowLine} />
                  <span className={styles.compArrowLabel}>Rollup</span>
                  <div className={styles.compArrowLine} />
                </div>
                <div className={styles.compSide}>
                  <div className={styles.compIcon} style={{background:'rgba(34,211,238,0.1)',color:'var(--cyan)'}}>⬡</div>
                  <span className={styles.compNet}>Arbitrum L2</span>
                  <span className={styles.compGood}>~40,000 TPS</span>
                  <span className={styles.compSub}>Cents per transaction</span>
                </div>
              </div>
              <div className={styles.compNote}>
                Optimistic Rollup batches thousands of transactions into a single L1 proof
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Stats ── */}
      <section className={styles.statsSection} ref={statsRef}>
        <div className="container">
          <div className={styles.statsGrid}>
            {stats.map(s => <StatCard key={s.label} stat={s} animate={statsVisible} />)}
          </div>
        </div>
      </section>

      {/* ── How it works ── */}
      <section className={`section ${styles.howSection}`}>
        <div className="container">
          <div className={styles.howGrid}>
            <div className={styles.howLeft}>
              <p className="section-label">How It Works</p>
              <h2 className="section-title">Arbitrum in Plain English</h2>
              <p className={styles.bodyText}>
                Optimistic Rollups assume transactions are valid by default and only run computation in case of a dispute — giving you Ethereum security at L2 speeds.
              </p>
            </div>
            <div className={styles.howSteps}>
              {steps.map((s, i) => (
                <div key={s.num} className={styles.step}>
                  <div className={styles.stepLeft}>
                    <div className={styles.stepNum}>{s.num}</div>
                    {i < steps.length - 1 && <div className={styles.stepLine} />}
                  </div>
                  <div className={styles.stepContent}>
                    <h4 className={styles.stepTitle}>{s.title}</h4>
                    <p className={styles.stepDesc}>{s.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Features ── */}
      <section className={`section ${styles.featuresSection}`}>
        <div className="container">
          <div className={styles.featHeader}>
            <p className="section-label">Benefits</p>
            <h2 className="section-title">Why Build on Arbitrum?</h2>
            <p className="section-subtitle">The leading Ethereum L2 by TVL — combining developer experience with user economics.</p>
          </div>
          <div className={styles.featGrid}>
            {features.map(f => (
              <div key={f.title} className={styles.featCard}>
                <div className={`${styles.featIcon} ${styles[`featIcon_${f.grad}`]}`}>{f.icon}</div>
                <span className={`badge badge-${f.grad === 'violet' ? 'violet' : f.grad}`}>{f.badge}</span>
                <h3 className={styles.featTitle}>{f.title}</h3>
                <p className={styles.featDesc}>{f.desc}</p>
                <div className={`${styles.featGlow} ${styles[`featGlow_${f.grad}`]}`} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="section">
        <div className="container">
          <div className={styles.cta}>
            <div className={styles.ctaOrb} />
            <div className={styles.ctaOrb2} />
            <p className="section-label" style={{justifyContent:'center'}}>Get Started</p>
            <h2 className={styles.ctaTitle}>Ready to dive deeper?</h2>
            <p className={styles.ctaSub}>Explore Web3 concepts, track live crypto prices, or mine your own blockchain blocks.</p>
            <div className={styles.ctaBtns}>
              <Link to="/concepts" className="btn-primary">Explore Concepts</Link>
              <Link to="/live-prices" className="btn-secondary">Live Prices</Link>
              <Link to="/simulator" className="btn-secondary">Block Simulator</Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
