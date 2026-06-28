import { useState, useMemo } from 'react';
import styles from './Concepts.module.css';

const concepts = [
  {
    id: 'web2-web3', category: 'Identity',
    icon: '🌐', grad: 'cyan',
    title: 'Web2 vs Web3',
    tagline: 'From platforms owning your data to you owning your digital life.',
    description: 'Web2 is the internet most people know — centralized platforms owned by corporations. Web3 shifts ownership to users through cryptography and decentralized networks.',
    tableHeaders: ['Aspect', 'Web2', 'Web3'],
    rows: [
      ['Data Ownership', 'Platform owns your data', 'You own your data'],
      ['Identity', 'Username / password', 'Cryptographic wallet'],
      ['Transactions', 'Requires middlemen (banks)', 'Peer-to-peer, trustless'],
      ['Censorship', 'Platforms can ban you', 'Censorship-resistant'],
      ['Revenue', 'Platforms profit from users', 'Users earn via tokens/NFTs'],
    ],
    advantages: ['No single point of failure', 'True ownership of digital assets', 'Permissionless innovation', 'Transparent, auditable code'],
    useCases: ['DeFi (decentralized finance)', 'NFT marketplaces', 'DAOs (decentralized orgs)', 'On-chain gaming'],
    didYouKnow: 'The term "Web3" was coined by Ethereum co-founder Gavin Wood in 2014, describing a decentralized online ecosystem based on blockchain.',
  },
  {
    id: 'eth-btc', category: 'Blockchains',
    icon: '⛓', grad: 'purple',
    title: 'Ethereum vs Bitcoin',
    tagline: 'Digital gold meets programmable money — two very different visions.',
    description: 'Bitcoin is digital gold — a store of value and payment network. Ethereum is a programmable blockchain — a platform for decentralized applications.',
    tableHeaders: ['Aspect', 'Bitcoin', 'Ethereum'],
    rows: [
      ['Purpose', 'Digital money / store of value', 'Programmable smart contracts'],
      ['Consensus', 'Proof of Work (PoW)', 'Proof of Stake (PoS)'],
      ['Block time', '~10 minutes', '~12 seconds'],
      ['Supply cap', '21 million BTC (hard cap)', 'No hard cap (deflationary)'],
      ['Smart contracts', 'Limited (Script)', 'Full Turing-complete EVM'],
    ],
    advantages: ['Bitcoin: maximum security, simplicity, sound money', 'Ethereum: programmable, DeFi-native, huge ecosystem', 'Both are permissionless and fully decentralized'],
    useCases: ['Bitcoin: payments, savings, treasury reserves', 'Ethereum: DeFi, NFTs, DAOs, L2 settlement'],
    didYouKnow: 'Ethereum\'s merge to Proof of Stake in September 2022 reduced its energy consumption by ~99.95% — equivalent to removing 2 million cars from the road.',
  },
  {
    id: 'keys', category: 'Cryptography',
    icon: '🔑', grad: 'blue',
    title: 'Public Key vs Private Key',
    tagline: 'Your blockchain identity — one to share, one to guard with your life.',
    description: 'Your blockchain identity is a cryptographic key pair. The private key is your secret — it signs transactions. The public key is shared freely — anyone can send you assets.',
    tableHeaders: ['Aspect', 'Public Key', 'Private Key'],
    rows: [
      ['Visibility', 'Shared openly', 'Must stay secret'],
      ['Purpose', 'Receive funds, verify identity', 'Sign transactions, prove ownership'],
      ['Loss consequence', 'No problem — derive from private', 'Irreversible loss of all assets'],
      ['Analogy', 'Your bank account number', 'Your bank PIN (never share)'],
      ['Format', '64 hex chars (address)', '256-bit random number'],
    ],
    advantages: ['No central authority holds your keys', 'Asymmetric cryptography is mathematically unbreakable', 'Self-custody removes counterparty risk'],
    useCases: ['Signing DeFi transactions', 'NFT ownership proof', 'Multi-sig wallets', 'Hardware wallets (cold storage)'],
    didYouKnow: 'There are more possible private keys (2²⁵⁶) than atoms estimated to exist in the observable universe (~10⁸⁰). Guessing one is effectively impossible.',
  },
  {
    id: 'blockchain-db', category: 'Data Storage',
    icon: '🗄', grad: 'violet',
    title: 'Blockchain vs Traditional DB',
    tagline: 'Speed and control vs. immutability and trustlessness.',
    description: 'Traditional databases are fast and efficient but require trust in whoever controls them. Blockchains trade some performance for verifiable, tamper-proof, decentralized record-keeping.',
    tableHeaders: ['Aspect', 'Traditional DB', 'Blockchain'],
    rows: [
      ['Control', 'Centralized admin', 'Decentralized validators'],
      ['Mutability', 'Data can be altered / deleted', 'Immutable — history is permanent'],
      ['Trust', 'Requires trusting the operator', 'Trustless, cryptographically verified'],
      ['Speed', 'Millions of TPS', 'Tens to thousands of TPS'],
      ['Transparency', 'Private by default', 'Public and auditable'],
    ],
    advantages: ['No single party can alter historical records', 'Auditable by anyone, anytime', 'Eliminates reconciliation between parties'],
    useCases: ['Supply chain provenance', 'Financial settlement', 'Voting systems', 'Medical records (privacy chains)'],
    didYouKnow: 'The Bitcoin blockchain has never been successfully hacked in over 15 years of operation, despite being the most valuable target in computing history.',
  },
];

const CATEGORIES = ['All', 'Identity', 'Blockchains', 'Cryptography', 'Data Storage'];

export default function Concepts() {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [expandedId, setExpandedId] = useState(null);
  const [progress, setProgress] = useState(new Set());

  const filtered = useMemo(() => {
    return concepts.filter(c => {
      const matchCat = activeCategory === 'All' || c.category === activeCategory;
      const q = search.toLowerCase();
      const matchSearch = !q || c.title.toLowerCase().includes(q) || c.description.toLowerCase().includes(q) || c.category.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [search, activeCategory]);

  const toggleExpand = (id) => {
    setExpandedId(prev => prev === id ? null : id);
    setProgress(prev => { const n = new Set(prev); n.add(id); return n; });
  };

  const pct = Math.round((progress.size / concepts.length) * 100);

  return (
    <div className={styles.page}>
      <div className="container">

        {/* Header */}
        <div className={styles.header}>
          <div className={styles.headerLeft}>
            <p className="section-label">Educational</p>
            <h1 className="section-title">Core Web3 Concepts</h1>
            <p className="section-subtitle">
              Side-by-side breakdowns of the ideas powering the decentralised web. Plain language, zero jargon.
            </p>
          </div>
          <div className={styles.headerRight}>
            <div className={styles.progressRing}>
              <svg width="72" height="72" viewBox="0 0 72 72">
                <circle cx="36" cy="36" r="30" fill="none" stroke="var(--border)" strokeWidth="4"/>
                <circle
                  cx="36" cy="36" r="30" fill="none"
                  stroke="url(#pGrad)" strokeWidth="4"
                  strokeLinecap="round"
                  strokeDasharray={`${2*Math.PI*30}`}
                  strokeDashoffset={`${2*Math.PI*30*(1-pct/100)}`}
                  transform="rotate(-90 36 36)"
                  style={{transition:'stroke-dashoffset 0.5s ease'}}
                />
                <defs>
                  <linearGradient id="pGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#22d3ee"/>
                    <stop offset="100%" stopColor="#3b82f6"/>
                  </linearGradient>
                </defs>
              </svg>
              <span className={styles.progressPct}>{pct}%</span>
            </div>
            <div className={styles.progressLabel}>
              <span>{progress.size}/{concepts.length} explored</span>
              <span>Learning progress</span>
            </div>
          </div>
        </div>

        {/* Search & Filters */}
        <div className={styles.controls}>
          <div className={styles.searchWrap}>
            <span className={styles.searchIcon}>⌕</span>
            <input
              className={styles.searchInput}
              placeholder="Search concepts…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            {search && <button className={styles.clearBtn} onClick={() => setSearch('')}>✕</button>}
          </div>
          <div className={styles.filters}>
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                className={`${styles.filterBtn} ${activeCategory === cat ? styles.filterActive : ''}`}
                onClick={() => setActiveCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Results count */}
        {search && (
          <p className={styles.resultCount}>
            {filtered.length} result{filtered.length !== 1 ? 's' : ''} for "{search}"
          </p>
        )}

        {/* Cards */}
        <div className={styles.grid}>
          {filtered.length === 0 && (
            <div className={styles.empty}>
              <span>🔍</span>
              <p>No concepts match your search.</p>
              <button className="btn-secondary" onClick={() => { setSearch(''); setActiveCategory('All'); }}>Clear filters</button>
            </div>
          )}

          {filtered.map(c => {
            const isOpen = expandedId === c.id;
            const isSeen = progress.has(c.id);
            return (
              <div key={c.id} className={`${styles.card} ${styles[`card_${c.grad}`]} ${isOpen ? styles.cardOpen : ''}`}>

                {/* Card header - always visible */}
                <div className={styles.cardTop}>
                  <div className={styles.cardTopLeft}>
                    <div className={`${styles.cardIcon} ${styles[`icon_${c.grad}`]}`}>{c.icon}</div>
                    <div>
                      <span className={styles.cardCategory}>{c.category}</span>
                      <h2 className={styles.cardTitle}>{c.title}</h2>
                      <p className={styles.cardTagline}>{c.tagline}</p>
                    </div>
                  </div>
                  <div className={styles.cardTopRight}>
                    {isSeen && <span className={styles.seenBadge}>✓ Explored</span>}
                    <button
                      className={`${styles.expandBtn} ${isOpen ? styles.expandBtnOpen : ''}`}
                      onClick={() => toggleExpand(c.id)}
                    >
                      {isOpen ? '−' : '+'}
                    </button>
                  </div>
                </div>

                {/* Expanded content */}
                <div className={`${styles.cardBody} ${isOpen ? styles.cardBodyOpen : ''}`}>
                  <p className={styles.cardDesc}>{c.description}</p>

                  {/* Comparison Table */}
                  <div className={styles.tableWrap}>
                    <table className={styles.table}>
                      <thead>
                        <tr>{c.tableHeaders.map(h => <th key={h}>{h}</th>)}</tr>
                      </thead>
                      <tbody>
                        {c.rows.map(row => (
                          <tr key={row[0]}>
                            {row.map((cell, i) => (
                              <td key={i} className={i === 0 ? styles.rowLabel : ''}>{cell}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className={styles.bottomGrid}>
                    <div className={styles.bottomSection}>
                      <h4 className={styles.bottomTitle}>✓ Advantages</h4>
                      <ul className={styles.list}>
                        {c.advantages.map(a => <li key={a}>{a}</li>)}
                      </ul>
                    </div>
                    <div className={styles.bottomSection}>
                      <h4 className={styles.bottomTitle}>◎ Use Cases</h4>
                      <ul className={styles.list}>
                        {c.useCases.map(u => <li key={u}>{u}</li>)}
                      </ul>
                    </div>
                  </div>

                  {/* Did You Know */}
                  <div className={styles.didYouKnow}>
                    <span className={styles.dykIcon}>💡</span>
                    <div>
                      <strong>Did You Know?</strong>
                      <p>{c.didYouKnow}</p>
                    </div>
                  </div>
                </div>

                {/* Gradient glow */}
                <div className={`${styles.cardGlow} ${styles[`glow_${c.grad}`]}`} />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
