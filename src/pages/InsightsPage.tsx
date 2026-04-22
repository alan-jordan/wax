import { useMemo, useState, useRef, useCallback } from 'react'
import { useCollection } from '@/hooks/useCollection'
import { getEnrichCache, setEnrichEntry } from '@/store/localStorage'
import { fetchMarketplaceStats, fetchReleaseCountry } from '@/api/discogs'
import type { EnrichEntry } from '@/store/localStorage'
import type { StoredRecord } from '@/types/discogs'

// ── data helpers ─────────────────────────────────────────────────

function cleanArtist(name: string) {
  return name.replace(/\s*\(\d+\)\s*$/, '').trim()
}

function countBy<T>(items: T[], key: (item: T) => string | string[], n = 12) {
  const counts: Record<string, number> = {}
  for (const item of items) {
    const keys = Array.isArray(key(item)) ? key(item) as string[] : [key(item) as string]
    for (const k of keys) if (k) counts[k] = (counts[k] ?? 0) + 1
  }
  return Object.entries(counts)
    .sort(([, a], [, b]) => b - a)
    .slice(0, n)
    .map(([label, count]) => ({ label, count }))
}

function byDecade(records: StoredRecord[]) {
  const counts: Record<number, number> = {}
  for (const r of records) {
    const y = parseInt(r.year)
    if (!isNaN(y) && y > 1900) {
      const d = Math.floor(y / 10) * 10
      counts[d] = (counts[d] ?? 0) + 1
    }
  }
  return Object.entries(counts)
    .map(([d, c]) => ({ label: `${d}s`, count: c }))
    .sort((a, b) => parseInt(a.label) - parseInt(b.label))
}

function addedByMonth(records: StoredRecord[]) {
  if (!records.length) return []
  const counts: Record<string, number> = {}
  for (const r of records) {
    const d = new Date(r.added_at)
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    counts[key] = (counts[key] ?? 0) + 1
  }
  const sorted = Object.entries(counts).sort(([a], [b]) => a.localeCompare(b))
  if (sorted.length < 2) return sorted.map(([month, count]) => ({ month, count }))
  const [fy, fm] = sorted[0][0].split('-').map(Number)
  const [ly, lm] = sorted[sorted.length - 1][0].split('-').map(Number)
  const map = Object.fromEntries(sorted)
  const result: { month: string; count: number }[] = []
  let y = fy, m = fm
  while (y < ly || (y === ly && m <= lm)) {
    const key = `${y}-${String(m).padStart(2, '0')}`
    result.push({ month: key, count: map[key] ?? 0 })
    m++; if (m > 12) { m = 1; y++ }
  }
  return result
}

// ── chart components ──────────────────────────────────────────────

function HBar({ data, accent = true }: { data: { label: string; count: number }[]; accent?: boolean }) {
  const max = Math.max(...data.map(d => d.count), 1)
  return (
    <div className="space-y-2.5">
      {data.map(({ label, count }) => (
        <div key={label} className="flex items-center gap-3">
          <span className="text-xs text-wax-muted w-24 shrink-0 text-right truncate" title={label}>{label}</span>
          <div className="flex-1 h-4 bg-wax-border rounded overflow-hidden">
            <div
              className={`h-full rounded transition-all duration-500 ${accent ? 'bg-wax-accent' : 'bg-wax-muted/60'}`}
              style={{ width: `${(count / max) * 100}%` }}
            />
          </div>
          <span className="text-xs text-wax-muted w-5 text-right">{count}</span>
        </div>
      ))}
    </div>
  )
}

function TimelineChart({ data }: { data: { month: string; count: number }[] }) {
  if (data.length < 3) return (
    <p className="text-xs text-wax-muted italic">Not enough data for a timeline.</p>
  )
  const W = 800, H = 120, padX = 2, padTop = 8, padBottom = 20
  const innerH = H - padTop - padBottom
  const max = Math.max(...data.map(d => d.count), 1)
  const pts = data.map((d, i) => ({
    x: padX + (i / (data.length - 1)) * (W - padX * 2),
    y: padTop + innerH - (d.count / max) * innerH,
    ...d,
  }))
  const lineD = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ')
  const areaD = `${lineD} L ${pts[pts.length - 1].x.toFixed(1)} ${H - padBottom} L ${pts[0].x.toFixed(1)} ${H - padBottom} Z`
  const labelIdxs = [0, Math.floor(data.length / 2), data.length - 1]
  function fmtMonth(key: string) {
    const [y, m] = key.split('-')
    return `${new Date(Number(y), Number(m) - 1).toLocaleString('default', { month: 'short' })} ${y}`
  }
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ height: 120 }} preserveAspectRatio="none">
      <defs>
        <linearGradient id="tl-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e8c547" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#e8c547" stopOpacity="0.02" />
        </linearGradient>
      </defs>
      <path d={areaD} fill="url(#tl-grad)" />
      <path d={lineD} fill="none" stroke="#e8c547" strokeWidth="1.5" strokeLinejoin="round" />
      {labelIdxs.map(idx => (
        <text key={idx} x={pts[idx].x} y={H - 2}
          textAnchor={idx === 0 ? 'start' : idx === data.length - 1 ? 'end' : 'middle'}
          fontSize="9" fill="#6b7280">
          {fmtMonth(data[idx].month)}
        </text>
      ))}
    </svg>
  )
}

function StatCard({ label, value, sub }: { label: string; value: string | number; sub?: string }) {
  return (
    <div className="bg-wax-surface border border-wax-border rounded-xl p-4 flex flex-col gap-1">
      <span className="text-xs text-wax-muted uppercase tracking-wider">{label}</span>
      <span className="text-2xl font-bold text-white leading-none">{value}</span>
      {sub && <span className="text-xs text-wax-muted">{sub}</span>}
    </div>
  )
}

// ── enrich section ────────────────────────────────────────────────

const ENRICH_TTL = 7 * 24 * 60 * 60 * 1000
const RATE_DELAY = 1200 // ms between requests (~50/min, well under 60/min limit)

function useEnrich(collection: StoredRecord[]) {
  const [cache, setCache] = useState<Record<number, EnrichEntry>>(() => getEnrichCache())
  const [progress, setProgress] = useState({ done: 0, total: 0 })
  const [status, setStatus] = useState<'idle' | 'running' | 'done' | 'cancelled'>('idle')
  const cancelRef = useRef(false)

  const now = Date.now()
  const freshCache = useMemo(
    () => Object.fromEntries(Object.entries(cache).filter(([, v]) => now - v.fetched_at < ENRICH_TTL)),
    [cache, now],
  )
  const missing = collection.filter(r => !freshCache[r.id])
  const enrichedCount = collection.filter(r => !!freshCache[r.id]).length
  const hasFresh = enrichedCount > 0

  const start = useCallback(async () => {
    if (!missing.length) return
    cancelRef.current = false
    setStatus('running')
    setProgress({ done: 0, total: missing.length })

    for (let i = 0; i < missing.length; i++) {
      if (cancelRef.current) { setStatus('cancelled'); return }
      const r = missing[i]
      if (i > 0) await new Promise(res => setTimeout(res, RATE_DELAY))
      if (cancelRef.current) { setStatus('cancelled'); return }

      try {
        const [stats, country] = await Promise.allSettled([
          fetchMarketplaceStats(r.id),
          fetchReleaseCountry(r.id),
        ])
        const entry: EnrichEntry = {
          lowest_price: stats.status === 'fulfilled' ? (stats.value.lowest_price?.value ?? null) : null,
          currency: stats.status === 'fulfilled' ? (stats.value.lowest_price?.currency ?? null) : null,
          num_for_sale: stats.status === 'fulfilled' ? stats.value.num_for_sale : 0,
          country: country.status === 'fulfilled' ? country.value : null,
          fetched_at: Date.now(),
        }
        setEnrichEntry(r.id, entry)
        setCache(prev => ({ ...prev, [r.id]: entry }))
      } catch {
        const entry: EnrichEntry = { lowest_price: null, currency: null, num_for_sale: 0, country: null, fetched_at: Date.now() }
        setEnrichEntry(r.id, entry)
        setCache(prev => ({ ...prev, [r.id]: entry }))
      }

      setProgress({ done: i + 1, total: missing.length })
    }
    setStatus('done')
  }, [missing])

  const cancel = useCallback(() => { cancelRef.current = true }, [])

  return { freshCache, missing, hasFresh, enrichedCount, status, progress, start, cancel }
}

function EnrichSection({ collection }: { collection: StoredRecord[] }) {
  const { freshCache, missing, hasFresh, enrichedCount, status, progress, start, cancel } = useEnrich(collection)

  // Scope all derived stats to the current collection only — the cache
  // may contain entries for records that have since been removed.
  const collectionEntries = collection
    .map(r => ({ r, e: freshCache[r.id] ?? null }))
    .filter((x): x is { r: StoredRecord; e: EnrichEntry } => x.e !== null)

  const priced = collectionEntries.filter(({ e }) => e.lowest_price !== null)
  const totalValue = priced.reduce((s, { e }) => s + (e.lowest_price ?? 0), 0)
  const currencies = [...new Set(priced.map(({ e }) => e.currency).filter(Boolean))]
  const mixedCurrency = currencies.length > 1

  const topPriced = priced
    .sort((a, b) => (b.e.lowest_price ?? 0) - (a.e.lowest_price ?? 0))
    .slice(0, 10)

  const countryCounts = countBy(
    collectionEntries.filter(({ e }) => e.country),
    ({ e }) => e.country!,
    15,
  )

  const estMins = Math.ceil((missing.length * RATE_DELAY * 2) / 60000)

  return (
    <div className="bg-wax-surface border border-wax-border rounded-xl p-5 space-y-5">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-semibold">Market prices &amp; country</h2>
          <p className="text-xs text-wax-muted mt-0.5">
            {hasFresh
              ? `${enrichedCount} of ${collection.length} records enriched`
              : 'Fetches Discogs Marketplace + country data per release'}
          </p>
        </div>
        {status === 'idle' || status === 'done' || status === 'cancelled' ? (
          missing.length > 0 && (
            <button
              onClick={start}
              className="shrink-0 text-sm px-3 py-1.5 rounded bg-wax-accent text-black font-medium"
            >
              {hasFresh ? `Fetch ${missing.length} missing` : 'Fetch all'}
              <span className="text-black/60 ml-1 font-normal">~{estMins}m</span>
            </button>
          )
        ) : (
          <button
            onClick={cancel}
            className="shrink-0 text-sm px-3 py-1.5 rounded bg-wax-border text-wax-muted"
          >
            Cancel
          </button>
        )}
      </div>

      {status === 'running' && (
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs text-wax-muted">
            <span>Fetching {progress.done + 1} of {progress.total}…</span>
            <span>{Math.round((progress.done / progress.total) * 100)}%</span>
          </div>
          <div className="h-1.5 bg-wax-border rounded-full overflow-hidden">
            <div
              className="h-full bg-wax-accent rounded-full transition-all"
              style={{ width: `${(progress.done / progress.total) * 100}%` }}
            />
          </div>
          <p className="text-xs text-wax-muted">
            Respecting Discogs rate limits — roughly {RATE_DELAY / 1000}s per record
          </p>
        </div>
      )}

      {hasFresh && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* price side */}
          <div className="space-y-4">
            <div className="flex gap-3">
              <div className="bg-wax-bg border border-wax-border rounded-lg p-3 flex-1">
                <p className="text-xs text-wax-muted uppercase tracking-wider">Est. collection value</p>
                <p className="text-xl font-bold text-wax-accent mt-1">
                  {totalValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  {!mixedCurrency && currencies[0] ? ` ${currencies[0]}` : ''}
                </p>
                {mixedCurrency && <p className="text-xs text-wax-muted">Mixed currencies · approx.</p>}
                <p className="text-xs text-wax-muted mt-0.5">Lowest Marketplace price per record</p>
              </div>
              <div className="bg-wax-bg border border-wax-border rounded-lg p-3 flex-1">
                <p className="text-xs text-wax-muted uppercase tracking-wider">On sale now</p>
                <p className="text-xl font-bold text-white mt-1">{priced.length}</p>
                <p className="text-xs text-wax-muted mt-0.5">of {collection.length} records</p>
              </div>
            </div>

            {topPriced.length > 0 && (
              <div>
                <h3 className="text-xs text-wax-muted uppercase tracking-wider mb-2">Most valuable</h3>
                <div className="space-y-1.5">
                  {topPriced.map(({ r, e }, i) => (
                    <div key={r.id} className="flex items-baseline gap-2">
                      <span className="text-xs text-wax-muted w-4 text-right shrink-0">{i + 1}</span>
                      <span className="text-sm text-white truncate flex-1">{r.title}</span>
                      <span className="text-sm font-medium text-wax-accent shrink-0">
                        {e.lowest_price!.toFixed(2)}{e.currency ? ` ${e.currency}` : ''}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* country side */}
          {countryCounts.length > 0 && (
            <div>
              <h3 className="text-xs text-wax-muted uppercase tracking-wider mb-3">Country of origin</h3>
              <HBar data={countryCounts} accent={false} />
            </div>
          )}
        </div>
      )}

      {!hasFresh && status !== 'running' && (
        <p className="text-xs text-wax-muted">
          2 API calls per record (Marketplace + Release). Cached for 7 days.
        </p>
      )}
    </div>
  )
}

// ── page ──────────────────────────────────────────────────────────

export default function InsightsPage() {
  const { collection } = useCollection()

  const years = collection.map(r => parseInt(r.year)).filter(y => !isNaN(y) && y > 1900)
  const oldest = years.length ? Math.min(...years) : null
  const newest = years.length ? Math.max(...years) : null
  const uniqueArtists = new Set(
    collection.map(r => cleanArtist(r.artist)).filter(a => a && a.toLowerCase() !== 'various')
  ).size

  const decades = useMemo(() => byDecade(collection), [collection])
  const artists = useMemo(() =>
    countBy(collection, r => cleanArtist(r.artist)).filter(d => d.label.toLowerCase() !== 'various'),
    [collection])
  const genres = useMemo(() => countBy(collection, r => r.genres ?? []), [collection])
  const styles = useMemo(() => countBy(collection, r => r.styles ?? [], 15), [collection])
  const formats = useMemo(() => countBy(collection, r => r.formats ?? []), [collection])
  const labels = useMemo(() => countBy(collection, r => r.labels ?? []), [collection])
  const timeline = useMemo(() => addedByMonth(collection), [collection])

  const hasGenreData = collection.some(r => r.genres && r.genres.length > 0)

  if (!collection.length) {
    return (
      <div className="flex flex-col items-center justify-center h-[calc(100vh-57px)] gap-3 text-wax-muted">
        <svg viewBox="0 0 24 24" width="40" height="40" fill="currentColor" className="opacity-30">
          <circle cx="12" cy="12" r="10" /><circle cx="12" cy="12" r="3" fill="#0f0f0f" /><circle cx="12" cy="12" r="1" />
        </svg>
        <p className="text-sm">Import your collection to see insights.</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-[calc(100vh-57px)] overflow-y-auto">
      <div className="px-6 py-4 border-b border-wax-border">
        <h1 className="text-lg font-semibold">Insights</h1>
        <p className="text-xs text-wax-muted mt-0.5">A look at your collection</p>
      </div>

      <div className="px-6 py-5 space-y-5 max-w-4xl w-full mx-auto pb-10">

        {/* stat row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatCard label="Records" value={collection.length} />
          <StatCard label="Artists" value={uniqueArtists} />
          {oldest && newest && (
            <StatCard label="Year span" value={`${newest - oldest} yrs`} sub={`${oldest} – ${newest}`} />
          )}
          {oldest && <StatCard label="Oldest" value={oldest} />}
        </div>

        {/* decade + artists */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-wax-surface border border-wax-border rounded-xl p-5">
            <h2 className="text-sm font-semibold mb-4">Records by decade</h2>
            <HBar data={decades} />
          </div>
          <div className="bg-wax-surface border border-wax-border rounded-xl p-5">
            <h2 className="text-sm font-semibold mb-4">Top artists</h2>
            <HBar data={artists} />
          </div>
        </div>

        {/* genre + style */}
        {hasGenreData ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-wax-surface border border-wax-border rounded-xl p-5">
              <h2 className="text-sm font-semibold mb-4">Genres</h2>
              <HBar data={genres} />
            </div>
            <div className="bg-wax-surface border border-wax-border rounded-xl p-5">
              <h2 className="text-sm font-semibold mb-4">Styles</h2>
              <HBar data={styles} />
            </div>
          </div>
        ) : (
          <div className="bg-wax-surface border border-wax-border rounded-xl p-4 text-center">
            <p className="text-sm text-wax-muted">
              Re-import your collection to unlock genre, style, format &amp; label charts.
            </p>
          </div>
        )}

        {/* format + label — only when data exists */}
        {hasGenreData && (formats.length > 0 || labels.length > 0) && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {formats.length > 0 && (
              <div className="bg-wax-surface border border-wax-border rounded-xl p-5">
                <h2 className="text-sm font-semibold mb-4">Formats</h2>
                <HBar data={formats} accent={false} />
              </div>
            )}
            {labels.length > 0 && (
              <div className="bg-wax-surface border border-wax-border rounded-xl p-5">
                <h2 className="text-sm font-semibold mb-4">Labels</h2>
                <HBar data={labels} accent={false} />
              </div>
            )}
          </div>
        )}

        {/* timeline */}
        <div className="bg-wax-surface border border-wax-border rounded-xl p-5">
          <h2 className="text-sm font-semibold mb-1">Added over time</h2>
          <p className="text-xs text-wax-muted mb-4">Records per month, by Discogs date added</p>
          <TimelineChart data={timeline} />
        </div>

        {/* enrich: prices + country */}
        <EnrichSection collection={collection} />

      </div>
    </div>
  )
}
