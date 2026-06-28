import { useState, useEffect, useCallback, useRef } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer
} from 'recharts';
import styles from './LivePrices.module.css';

const COINS = [
  { id: 'bitcoin',      symbol: 'BTC', name: 'Bitcoin',  icon: '₿', color: '#f7931a' },
  { id: 'ethereum',     symbol: 'ETH', name: 'Ethereum', icon: 'Ξ', color: '#627eea' },
  { id: 'arbitrum',     symbol: 'ARB', name: 'Arbitrum', icon: '⬡', color: '#4f6ef7' },
  { id: 'solana',       symbol: 'SOL', name: 'Solana',   icon: '◎', color: '#9b6dff' },
  { id: 'polygon-ecosystem-token',symbol: 'POL', name: 'Polygon',  icon: '⬟', color: '#8247e5' },
];

// ─── helpers ──────────────────────────────────────────────────────────────────

function formatPrice(price) {
  if (!price && price !== 0) return '—';
  if (price >= 1000) return '$' + price.toLocaleString('en-US', { maximumFractionDigits: 2 });
  if (price >= 1)    return '$' + price.toFixed(2);
  return '$' + price.toFixed(4);
}

function formatChange(val) {
  if (val == null) return '—';
  return (val >= 0 ? '+' : '') + val.toFixed(2) + '%';
}

function formatHour(ts) {
  return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

// ─── custom tooltip ───────────────────────────────────────────────────────────

function ChartTooltip({ active, payload, coinColor }) {
  if (!active || !payload?.length) return null;
  const { time, price } = payload[0].payload;
  return (
    <div className={styles.tooltip}>
      <span className={styles.tooltipTime}>{formatHour(time)}</span>
      <span className={styles.tooltipPrice} style={{ color: coinColor }}>{formatPrice(price)}</span>
    </div>
  );
}

// ─── skeleton components ───────────────────────────────────────────────────────

function ChartSkeleton() {
  return (
    <div className={styles.chartSkeleton}>
      <div className={styles.chartSkeletonInner} />
    </div>
  );
}

function CardsSkeleton() {
  return (
    <div className={styles.loadingGrid}>
      {COINS.map((c) => (
        <div key={c.id} className={styles.skeletonCard}>
          <div className={styles.skeletonRow} />
          <div className={`${styles.skeletonRow} ${styles.wide}`} />
          <div className={`${styles.skeletonRow} ${styles.narrow}`} />
        </div>
      ))}
    </div>
  );
}

// ─── main component ────────────────────────────────────────────────────────────

export default function LivePrices() {
  const [prices, setPrices]           = useState({});          // { coinId: { usd, usd_24h_change } }
  const [selectedId, setSelectedId]   = useState('bitcoin');
  const [chartData, setChartData]     = useState([]);
  const [pricesLoading, setPricesLoading]   = useState(true);
  const [chartLoading, setChartLoading]     = useState(true);
  const [pricesError, setPricesError]       = useState(null);
  const [chartError, setChartError]         = useState(null);
  const [lastUpdated, setLastUpdated]       = useState(null);
  const [refreshing, setRefreshing]         = useState(false);
  const chartRef = useRef(null);

  // ── fetch current prices ────────────────────────────────────────────────────
  const fetchPrices = useCallback(async (isManual = false) => {
    if (isManual) setRefreshing(true);
    else setPricesLoading(true);
    setPricesError(null);
    try {
      const ids = COINS.map((c) => c.id).join(',');
      const res = await fetch(
        `https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd&include_24hr_change=true`
      );
      if (!res.ok) throw new Error(`API error ${res.status}`);
      const json = await res.json();
      setPrices(json);
      setLastUpdated(new Date());
    } catch (err) {
      setPricesError('Could not load prices. Check your connection and try again.');
    } finally {
      setPricesLoading(false);
      setRefreshing(false);
    }
  }, []);

  // ── fetch 24-hour chart history ─────────────────────────────────────────────
  const fetchChart = useCallback(async (coinId) => {
    setChartLoading(true);
    setChartError(null);
    setChartData([]);
    try {
      const res = await fetch(
        `https://api.coingecko.com/api/v3/coins/${coinId}/market_chart?vs_currency=usd&days=1&interval=hourly`
      );
      if (!res.ok) throw new Error(`API error ${res.status}`);
      const json = await res.json();
      // json.prices is [[timestamp, price], ...]
      const mapped = json.prices.map(([ts, price]) => ({ time: ts, price }));
      setChartData(mapped);
    } catch (err) {
      setChartError('Could not load chart data.');
    } finally {
      setChartLoading(false);
    }
  }, []);

  // initial load
  useEffect(() => { fetchPrices(); }, [fetchPrices]);
  useEffect(() => { fetchChart(selectedId); }, [selectedId, fetchChart]);

  // ── derived values ──────────────────────────────────────────────────────────
  const selectedCoin   = COINS.find((c) => c.id === selectedId);
  const selectedPrice  = prices[selectedId];
  const chartIsUp      = selectedPrice ? selectedPrice.usd_24h_change >= 0 : true;
  const chartColor     = chartIsUp ? '#10b981' : '#ef4444';
  const gradientId     = `chartGrad-${selectedId}`;

  // price range for Y axis
  const priceValues = chartData.map((d) => d.price);
  const minPrice    = priceValues.length ? Math.min(...priceValues) : 0;
  const maxPrice    = priceValues.length ? Math.max(...priceValues) : 0;
  const padding     = (maxPrice - minPrice) * 0.08 || 1;
  const yDomain     = [minPrice - padding, maxPrice + padding];

  const timeStr = lastUpdated
    ? lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    : null;

  // ── render ──────────────────────────────────────────────────────────────────
  return (
    <div className={styles.page}>
      <div className="container">

        {/* Header */}
        <div className={styles.header}>
          <div>
            <p className="section-label">Market Data</p>
            <h1 className="section-title">Live Crypto Prices</h1>
            <p className="section-subtitle">
              Real-time data via CoinGecko. Click a coin to explore its 24-hour price history.
            </p>
          </div>
          <div className={styles.controls}>
            {timeStr && <span className={styles.updated}>Updated {timeStr}</span>}
            <button
              className={`btn-secondary ${styles.refreshBtn}`}
              onClick={() => { fetchPrices(true); fetchChart(selectedId); }}
              disabled={pricesLoading || refreshing || chartLoading}
            >
              {refreshing ? <span className={styles.spinner} /> : '↻'}
              Refresh
            </button>
          </div>
        </div>

        {/* ── Chart panel ── */}
        <div className={styles.chartPanel}>
          {/* Chart header */}
          <div className={styles.chartHeader}>
            <div className={styles.chartCoinInfo}>
              <span className={styles.chartCoinIcon} style={{ background: selectedCoin.color + '20', color: selectedCoin.color }}>
                {selectedCoin.icon}
              </span>
              <div>
                <div className={styles.chartCoinName}>{selectedCoin.name}</div>
                <div className={styles.chartCoinSymbol}>{selectedCoin.symbol} · 24h chart</div>
              </div>
            </div>
            <div className={styles.chartStats}>
              {selectedPrice && !pricesLoading ? (
                <>
                  <span className={styles.chartPrice}>{formatPrice(selectedPrice.usd)}</span>
                  <span className={`${styles.chartChange} ${chartIsUp ? styles.up : styles.down}`}>
                    {chartIsUp ? '↑' : '↓'} {formatChange(selectedPrice.usd_24h_change)}
                  </span>
                </>
              ) : (
                <div className={styles.chartStatsSkeleton} />
              )}
            </div>
          </div>

          {/* Chart body */}
          <div className={styles.chartBody} ref={chartRef}>
            {chartLoading && <ChartSkeleton />}

            {chartError && !chartLoading && (
              <div className={styles.chartError}>
                <span>⚠</span>
                <p>{chartError}</p>
                <button className="btn-secondary" onClick={() => fetchChart(selectedId)}>Retry</button>
              </div>
            )}

            {!chartLoading && !chartError && chartData.length > 0 && (
              <ResponsiveContainer width="100%" height={280}>
                <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%"  stopColor={chartColor} stopOpacity={0.25} />
                      <stop offset="95%" stopColor={chartColor} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="rgba(255,255,255,0.05)"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="time"
                    tickFormatter={formatHour}
                    tick={{ fill: '#475569', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    interval="preserveStartEnd"
                    minTickGap={60}
                  />
                  <YAxis
                    domain={yDomain}
                    tickFormatter={(v) => formatPrice(v)}
                    tick={{ fill: '#475569', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    width={80}
                    tickCount={5}
                  />
                  <Tooltip
                    content={<ChartTooltip coinColor={chartColor} />}
                    cursor={{ stroke: chartColor, strokeWidth: 1, strokeDasharray: '4 4' }}
                  />
                  <Area
                    type="monotone"
                    dataKey="price"
                    stroke={chartColor}
                    strokeWidth={2}
                    fill={`url(#${gradientId})`}
                    dot={false}
                    activeDot={{ r: 5, fill: chartColor, stroke: '#080b14', strokeWidth: 2 }}
                    animationDuration={500}
                    animationEasing="ease-out"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Coin selector tabs inside chart panel */}
          <div className={styles.coinTabs}>
            {COINS.map((coin) => (
              <button
                key={coin.id}
                className={`${styles.coinTab} ${selectedId === coin.id ? styles.coinTabActive : ''}`}
                style={selectedId === coin.id ? { '--tab-color': coin.color } : {}}
                onClick={() => setSelectedId(coin.id)}
              >
                <span className={styles.coinTabIcon}>{coin.icon}</span>
                <span className={styles.coinTabSymbol}>{coin.symbol}</span>
              </button>
            ))}
          </div>
        </div>

        {/* ── Price Cards ── */}
        <div className={styles.sectionLabel}>All Assets</div>

        {pricesLoading && !refreshing && <CardsSkeleton />}

        {pricesError && (
          <div className={styles.errorBox}>
            <span className={styles.errorIcon}>⚠</span>
            <div>
              <p className={styles.errorTitle}>Could not load prices</p>
              <p className={styles.errorMsg}>{pricesError}</p>
            </div>
            <button className="btn-secondary" onClick={() => fetchPrices(true)}>Try again</button>
          </div>
        )}

        {!pricesLoading && !pricesError && (
          <div className={styles.grid}>
            {COINS.map((coin) => {
              const d = prices[coin.id];
              if (!d) return null;
              const isUp = d.usd_24h_change >= 0;
              const isSelected = selectedId === coin.id;

              return (
                <button
                  key={coin.id}
                  className={`${styles.card} ${isSelected ? styles.cardSelected : ''} ${isUp ? styles.cardUp : styles.cardDown}`}
                  onClick={() => {
                    setSelectedId(coin.id);
                    chartRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                  }}
                  style={isSelected ? { '--coin-color': coin.color } : {}}
                >
                  <div className={styles.cardTop}>
                    <div className={styles.coinInfo}>
                      <div className={styles.coinIcon} style={{ background: coin.color + '1a', color: coin.color }}>
                        {coin.icon}
                      </div>
                      <div>
                        <div className={styles.coinName}>{coin.name}</div>
                        <div className={styles.coinSymbol}>{coin.symbol}</div>
                      </div>
                    </div>
                    <div className={`${styles.changeBadge} ${isUp ? styles.up : styles.down}`}>
                      <span className={styles.arrow}>{isUp ? '↑' : '↓'}</span>
                      {formatChange(d.usd_24h_change)}
                    </div>
                  </div>

                  <div className={styles.price}>{formatPrice(d.usd)}</div>

                  <div className={styles.changeBar}>
                    <div
                      className={`${styles.changeBarFill} ${isUp ? styles.barUp : styles.barDown}`}
                      style={{ width: `${Math.min(Math.abs(d.usd_24h_change) * 5, 100)}%` }}
                    />
                  </div>

                  <div className={styles.cardFooter}>
                    <span>24h change</span>
                    <span className={isUp ? styles.textUp : styles.textDown}>{formatChange(d.usd_24h_change)}</span>
                  </div>

                  {isSelected && (
                    <div className={styles.selectedIndicator} style={{ background: coin.color }}>
                      Viewing chart ↑
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {!pricesLoading && !pricesError && (
          <p className={styles.disclaimer}>
            Data provided by CoinGecko · Prices are indicative and may be delayed
          </p>
        )}

      </div>
    </div>
  );
}
