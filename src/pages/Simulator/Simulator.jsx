import { useState, useCallback, useRef } from 'react';
import styles from './Simulator.module.css';

/* ── SHA-256 via Web Crypto API ─────────────────────────────────────────── */
async function sha256(msg) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(msg));
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2,'0')).join('');
}
async function computeHash(index, prevHash, data, nonce, timestamp) {
  return sha256(`${index}${prevHash}${data}${nonce}${timestamp}`);
}

const GENESIS_PREV = '0000000000000000000000000000000000000000000000000000000000000000';
const DIFFICULTIES = [
  { label: 'Easy', prefix: '0', desc: '1 leading zero' },
  { label: 'Medium', prefix: '00', desc: '2 leading zeros' },
  { label: 'Hard', prefix: '000', desc: '3 leading zeros' },
];

const SAMPLE_TXNS = [
  ['Alice → Bob: 1.5 ETH', 'Bob → Carol: 0.8 ETH', 'Dave → Eve: 2.1 ETH'],
  ['Frank → Grace: 0.5 ETH', 'Heidi → Ivan: 3.0 ETH', 'Judy → Karl: 0.3 ETH'],
  ['Lena → Mike: 1.2 ETH', 'Nora → Otto: 0.9 ETH', 'Paul → Quinn: 4.0 ETH'],
  ['Rita → Sam: 0.7 ETH', 'Tina → Uma: 1.8 ETH', 'Vera → Walt: 2.5 ETH'],
];

function makeBlock(index, prevHash) {
  const txns = SAMPLE_TXNS[index - 1] || SAMPLE_TXNS[0];
  return {
    index,
    data: txns.join('\n'),
    transactions: txns,
    previousHash: prevHash,
    nonce: 0,
    hash: '',
    timestamp: new Date().toISOString(),
    isMined: false,
    isMining: false,
  };
}

/* ── Mining stats helper ─────────────────────────────────────────────────── */
function MiningStats({ stats }) {
  if (!stats) return null;
  return (
    <div className={styles.miningStats}>
      <div className={styles.mstat}><span>Attempts</span><strong>{stats.attempts.toLocaleString()}</strong></div>
      <div className={styles.mstat}><span>Time</span><strong>{(stats.ms/1000).toFixed(2)}s</strong></div>
      <div className={styles.mstat}><span>H/s</span><strong>{Math.round(stats.attempts/(stats.ms/1000)).toLocaleString()}</strong></div>
    </div>
  );
}

/* ── Block card ──────────────────────────────────────────────────────────── */
function BlockCard({ block, blockIdx, isValid, onDataChange, onMine, disabled, miningStats, difficulty }) {
  const isGenesis = blockIdx === 0;
  const status = block.isMining ? 'mining' : block.isMined ? (isValid ? 'valid' : 'invalid') : 'pending';
  const statusLabel = { mining: '⛏ Mining…', valid: '✓ Valid', invalid: '✗ Invalid', pending: '○ Unmined' }[status];

  return (
    <div className={`${styles.blockCard} ${styles[`block_${status}`]}`}>
      {/* Header */}
      <div className={styles.bHeader}>
        <div className={styles.bHeaderLeft}>
          <span className={styles.bIndex}>Block #{block.index}</span>
          {isGenesis && <span className={styles.genesisBadge}>Genesis</span>}
          <span className={`${styles.bStatus} ${styles[`bStatus_${status}`]}`}>{statusLabel}</span>
        </div>
        {block.isMining && (
          <div className={styles.miningDots}>
            <span/><span/><span/>
          </div>
        )}
      </div>

      {/* Timestamp */}
      <div className={styles.bTimestamp}>
        <span className={styles.bFieldLabel}>Timestamp</span>
        <span className={styles.bTimestampVal}>{block.timestamp}</span>
      </div>

      {/* Transactions */}
      <div className={styles.bField}>
        <span className={styles.bFieldLabel}>Transactions</span>
        <div className={styles.txList}>
          {block.transactions.map((tx, i) => (
            <div key={i} className={styles.txItem}>
              <span className={styles.txIcon}>⇄</span>
              <span>{tx}</span>
            </div>
          ))}
        </div>
        {!isGenesis && !disabled && (
          <textarea
            className={styles.bInput}
            value={block.data}
            onChange={e => onDataChange(blockIdx, e.target.value)}
            rows={3}
            disabled={block.isMining || disabled}
            placeholder="Enter transaction data…"
          />
        )}
      </div>

      {/* Previous Hash */}
      <div className={styles.bField}>
        <span className={styles.bFieldLabel}>Previous Hash</span>
        <div className={`${styles.bHash} ${blockIdx === 0 ? styles.genesisHash : ''}`}>
          {block.previousHash || (disabled ? 'Mine previous block first' : '—')}
        </div>
      </div>

      {/* Nonce */}
      <div className={styles.bFieldRow}>
        <div className={styles.bField}>
          <span className={styles.bFieldLabel}>Nonce</span>
          <div className={`${styles.bValue} ${block.isMining ? styles.bValueAnimating : ''}`}>
            {block.nonce.toLocaleString()}
          </div>
        </div>
        <div className={styles.bField}>
          <span className={styles.bFieldLabel}>Difficulty</span>
          <div className={styles.bValue}><code>{difficulty.prefix}…</code></div>
        </div>
      </div>

      {/* Hash */}
      <div className={styles.bField}>
        <span className={styles.bFieldLabel}>Hash Output</span>
        <div className={`${styles.bHash} ${styles.bHashLg} ${block.isMined ? (isValid ? styles.hashValid : styles.hashInvalid) : ''}`}>
          {block.isMining ? (
            <span className={styles.hashComputing}>Computing…</span>
          ) : block.hash ? (
            <>
              <span className={styles.hashPrefix}>{block.hash.slice(0, difficulty.prefix.length)}</span>
              {block.hash.slice(difficulty.prefix.length)}
            </>
          ) : '—'}
        </div>
      </div>

      {/* Mining stats */}
      {miningStats && <MiningStats stats={miningStats} />}

      {/* Mine button */}
      <button
        className={`${styles.mineBtn} ${block.isMining ? styles.mineBtnActive : ''} ${disabled ? styles.mineBtnDisabled : ''}`}
        onClick={() => onMine(blockIdx)}
        disabled={block.isMining || disabled}
      >
        {block.isMining ? (
          <><span className={styles.mineSpinner}/> Mining block…</>
        ) : block.isMined && isValid ? '⛏ Re-mine Block' : '⛏ Mine Block'}
      </button>

      {disabled && <p className={styles.disabledHint}>Mine Block #{blockIdx} first</p>}
    </div>
  );
}

/* ── Transaction Pool ────────────────────────────────────────────────────── */
const POOL_TXN = [
  'Zara → Alex: 0.4 ETH', 'Ben → Clara: 1.1 ETH', 'Dan → Eve: 2.6 ETH',
  'Finn → Gina: 0.2 ETH', 'Hana → Igor: 3.3 ETH', 'Jen → Kyle: 0.9 ETH',
];

function TxPool({ onAddToBlock }) {
  const [pool, setPool] = useState(POOL_TXN);
  const [selected, setSelected] = useState(new Set());
  const toggle = (tx) => setSelected(prev => {
    const n = new Set(prev);
    n.has(tx) ? n.delete(tx) : n.add(tx);
    return n;
  });

  return (
    <div className={styles.txPool}>
      <div className={styles.txPoolHeader}>
        <h3 className={styles.txPoolTitle}>📥 Transaction Pool (Mempool)</h3>
        <span className={styles.txPoolCount}>{pool.length} pending</span>
      </div>
      <p className={styles.txPoolDesc}>Select transactions to include in the next block. This simulates how miners choose from the mempool.</p>
      <div className={styles.txPoolList}>
        {pool.map(tx => (
          <div
            key={tx}
            className={`${styles.txPoolItem} ${selected.has(tx) ? styles.txPoolItemSel : ''}`}
            onClick={() => toggle(tx)}
          >
            <span className={styles.txPoolChk}>{selected.has(tx) ? '✓' : '○'}</span>
            <span className={styles.txPoolIcon}>⇄</span>
            <span className={styles.txPoolTx}>{tx}</span>
            <span className={styles.txPoolFee}>~$0.02</span>
          </div>
        ))}
      </div>
      {selected.size > 0 && (
        <button
          className={styles.addToBlockBtn}
          onClick={() => {
            onAddToBlock([...selected]);
            setPool(p => p.filter(tx => !selected.has(tx)));
            setSelected(new Set());
          }}
        >
          Include {selected.size} transaction{selected.size > 1 ? 's' : ''} in next block →
        </button>
      )}
    </div>
  );
}

/* ── Main Simulator ───────────────────────────────────────────────────────── */
export default function Simulator() {
  const [difficulty, setDifficulty] = useState(1); // index into DIFFICULTIES
  const [blocks, setBlocks] = useState([
    makeBlock(1, GENESIS_PREV),
    makeBlock(2, ''),
    makeBlock(3, ''),
    makeBlock(4, ''),
  ]);
  const [miningStats, setMiningStats] = useState({});
  const [lastAction, setLastAction] = useState(null);
  const abortRef = useRef({});

  const diff = DIFFICULTIES[difficulty];

  const updateBlock = useCallback((idx, updates) => {
    setBlocks(prev => { const n=[...prev]; n[idx]={...n[idx],...updates}; return n; });
  }, []);

  const handleDataChange = useCallback((idx, val) => {
    setBlocks(prev => {
      const next = [...prev];
      next[idx] = { ...next[idx], data: val, isMined: false, hash: '', nonce: 0,
        transactions: val.split('\n').filter(Boolean) };
      // Cascade invalidation forward
      for (let i = idx + 1; i < next.length; i++) {
        next[i] = { ...next[i], isMined: false, hash: '', nonce: 0,
          previousHash: i === idx + 1 ? '' : next[i].previousHash };
      }
      return next;
    });
    setLastAction(`✏️ Block #${idx+1} data changed — downstream blocks invalidated.`);
  }, []);

  const mineBlock = useCallback(async (blockIdx) => {
    const block = blocks[blockIdx];
    if (block.isMining) return;
    abortRef.current[blockIdx] = false;

    updateBlock(blockIdx, { isMining: true, nonce: 0, hash: '' });
    setLastAction(`⛏ Mining Block #${blockIdx+1}… searching for hash starting with "${diff.prefix}"`);

    const t0 = performance.now();
    let nonce = 0;
    let hash = '';
    const ts = new Date().toISOString();

    while (true) {
      if (abortRef.current[blockIdx]) { updateBlock(blockIdx, { isMining: false }); return; }
      hash = await computeHash(blockIdx+1, block.previousHash, block.data, nonce, ts);
      if (hash.startsWith(diff.prefix)) break;
      nonce++;
      if (nonce % 300 === 0) {
        updateBlock(blockIdx, { nonce });
        await new Promise(r => setTimeout(r, 0));
      }
    }

    const ms = performance.now() - t0;
    setMiningStats(prev => ({ ...prev, [blockIdx]: { attempts: nonce, ms } }));

    setBlocks(prev => {
      const next = [...prev];
      next[blockIdx] = { ...next[blockIdx], nonce, hash, timestamp: ts, isMined: true, isMining: false };
      // Update next block's previousHash & invalidate
      if (blockIdx + 1 < next.length) {
        next[blockIdx+1] = { ...next[blockIdx+1], previousHash: hash, isMined: false, hash: '', nonce: 0 };
      }
      return next;
    });

    setLastAction(`✅ Block #${blockIdx+1} mined in ${(ms/1000).toFixed(2)}s with nonce ${nonce.toLocaleString()}! Hash: ${hash.slice(0,20)}…`);
  }, [blocks, diff, updateBlock]);

  const validateChain = () => {
    const valid = blocks.every((b, i) => {
      if (!b.isMined) return false;
      if (i === 0) return b.previousHash === GENESIS_PREV;
      return b.previousHash === blocks[i-1].hash;
    });
    setLastAction(valid
      ? '🟢 Chain is VALID — all blocks are mined and hashes link correctly.'
      : '🔴 Chain is INVALID — one or more blocks have broken hash links.');
  };

  const addToNextUnmined = (txns) => {
    const idx = blocks.findIndex(b => !b.isMined);
    if (idx === -1) return;
    const added = txns.join('\n');
    handleDataChange(idx, blocks[idx].data + '\n' + added);
  };

  // Block is valid if: it's mined AND its previousHash matches previous block's hash (or genesis)
  const getValidity = (idx) => {
    const b = blocks[idx];
    if (!b.isMined) return false;
    const expected = idx === 0 ? GENESIS_PREV : blocks[idx-1].hash;
    return b.previousHash === expected && blocks[idx-1]?.isMined !== false || idx === 0;
  };

  const allMined = blocks.every(b => b.isMined);

  return (
    <div className={styles.page}>
      <div className="container">

        {/* Header */}
        <div className={styles.header}>
          <div>
            <p className="section-label">Interactive Demo</p>
            <h1 className="section-title">Blockchain Explorer</h1>
            <p className="section-subtitle">
              Mine real SHA-256 blocks, build a chain, and see immutability in action. Powered entirely by the Web Crypto API.
            </p>
          </div>
          <div className={styles.headerActions}>
            <button className="btn-secondary" onClick={validateChain}>🔍 Validate Chain</button>
          </div>
        </div>

        {/* Difficulty selector */}
        <div className={styles.diffPanel}>
          <div className={styles.diffLeft}>
            <span className={styles.diffTitle}>⚙ Mining Difficulty</span>
            <span className={styles.diffDesc}>Higher difficulty = more nonce attempts required</span>
          </div>
          <div className={styles.diffBtns}>
            {DIFFICULTIES.map((d, i) => (
              <button
                key={d.label}
                className={`${styles.diffBtn} ${difficulty === i ? styles.diffBtnActive : ''}`}
                onClick={() => {
                  setDifficulty(i);
                  // Reset all blocks when difficulty changes
                  setBlocks(prev => prev.map((b, idx) => ({
                    ...b, isMined: false, hash: '', nonce: 0,
                    previousHash: idx === 0 ? GENESIS_PREV : '',
                  })));
                  setMiningStats({});
                  setLastAction(`Difficulty changed to ${d.label} — all blocks reset.`);
                }}
              >
                <span className={styles.diffBtnLabel}>{d.label}</span>
                <span className={styles.diffBtnDesc}>{d.desc}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Action log */}
        {lastAction && (
          <div className={styles.actionLog}>
            <span className={styles.actionDot}/>
            {lastAction}
          </div>
        )}

        {/*
          True 2×2 Matrix layout:
            [Block 1] →h→ [Block 2]
                ↓v             ↓v
            [Block 3] →h→ [Block 4]

          Chain order: 1 → 2 → 3 → 4
          Arrow from Block2 goes DOWN to Block3, then Block3 → Block4
        */}
        <div className={styles.matrix}>

          {/* ── ROW 0 ── Block[0] | h-arrow(0→1) | Block[1] */}
          <div className={styles.mBlock}><BlockCard block={blocks[0]} blockIdx={0} isValid={getValidity(0)} onDataChange={handleDataChange} onMine={mineBlock} disabled={false} miningStats={miningStats[0]} difficulty={diff} /></div>

          <div className={`${styles.mArrowH} ${
            blocks[0].isMined && blocks[1].previousHash === blocks[0].hash ? styles.arrowValid :
            blocks[0].isMined && blocks[1].isMined ? styles.arrowBroken : ''
          }`}>
            <div className={styles.aLine} />
            <span className={styles.aHead}>→</span>
            <div className={styles.aLine} />
          </div>

          <div className={styles.mBlock}><BlockCard block={blocks[1]} blockIdx={1} isValid={getValidity(1)} onDataChange={handleDataChange} onMine={mineBlock} disabled={!blocks[0].isMined} miningStats={miningStats[1]} difficulty={diff} /></div>

          {/* ── ROW 1 (vertical arrows) ── */}
          {/* cell [1,0]: empty top-left of v-arrow row */}
          <div className={styles.mEmpty} />

          {/* cell [1,1]: empty middle */}
          <div className={styles.mEmpty} />

          {/* cell [1,2]: vertical arrow Block[1] → Block[2] (chain: 2→3) */}
          <div className={`${styles.mArrowV} ${
            blocks[1].isMined && blocks[2].previousHash === blocks[1].hash ? styles.arrowValid :
            blocks[1].isMined && blocks[2].isMined ? styles.arrowBroken : ''
          }`}>
           
          </div>

          {/* ── ROW 2 ── Block[2] | h-arrow(2→3) | Block[3] */}
          <div className={styles.mBlock}><BlockCard block={blocks[2]} blockIdx={2} isValid={getValidity(2)} onDataChange={handleDataChange} onMine={mineBlock} disabled={!blocks[1].isMined} miningStats={miningStats[2]} difficulty={diff} /></div>

          <div className={`${styles.mArrowH} ${
            blocks[2].isMined && blocks[3].previousHash === blocks[2].hash ? styles.arrowValid :
            blocks[2].isMined && blocks[3].isMined ? styles.arrowBroken : ''
          }`}>
            <div className={styles.aLine} />
            <span className={styles.aHead}>→</span>
            <div className={styles.aLine} />
          </div>

          <div className={styles.mBlock}><BlockCard block={blocks[3]} blockIdx={3} isValid={getValidity(3)} onDataChange={handleDataChange} onMine={mineBlock} disabled={!blocks[2].isMined} miningStats={miningStats[3]} difficulty={diff} /></div>

        </div>

        {/* Transaction Pool */}
        <TxPool onAddToBlock={addToNextUnmined} />

        {/* Educational explainer */}
        <div className={styles.explainer}>
          <h3 className={styles.explainerTitle}>How Proof of Work Mining Works</h3>
          <div className={styles.explainerGrid}>
            {[
              { n:'1', title:'Hash Function', body:'SHA-256 takes any input and produces a fixed 64-character hex output. The tiniest input change creates a completely different hash — this is the avalanche effect.', code:'index + prevHash + data + nonce → SHA-256 → hash' },
              { n:'2', title:'Difficulty Target', body:`Mining means finding a nonce where the hash starts with "${diff.prefix}". The miner tries nonce 0, 1, 2… until it matches. On average this takes 16^${diff.prefix.length} attempts.`, code:`hash.startsWith("${diff.prefix}") → VALID ✓` },
              { n:'3', title:'Chain Links', body:'Each block stores the previous block\'s hash. Changing Block 1\'s data changes its hash, invalidating Block 2\'s prevHash, which cascades through every block after it.', code:'block.prevHash === blocks[i-1].hash' },
            ].map(e => (
              <div key={e.n} className={styles.expCard}>
                <div className={styles.expNum}>{e.n}</div>
                <div>
                  <h4 className={styles.expTitle}>{e.title}</h4>
                  <p className={styles.expBody}>{e.body}</p>
                  <code className={styles.expCode}>{e.code}</code>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
