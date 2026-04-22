export default function RecommendationsPage() {
  return (
    <div className="flex flex-col items-center justify-center h-[calc(100vh-57px)] gap-6 px-6 text-center">
      <div className="w-16 h-16 rounded-2xl bg-[--color-wax-surface] border border-[--color-wax-border] flex items-center justify-center text-[--color-wax-accent]">
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M12 2a10 10 0 1 0 10 10" />
          <path d="M12 6v6l4 2" />
          <path d="M22 2 12 12" />
        </svg>
      </div>
      <div>
        <h1 className="text-xl font-bold text-white">AI Recommendations</h1>
        <p className="text-[--color-wax-muted] text-sm mt-2 max-w-sm">
          Coming soon — this page will analyse your collection and wishlist to suggest
          records you&apos;ll love using Claude.
        </p>
      </div>
      <div className="flex flex-col gap-2 w-full max-w-xs opacity-40 pointer-events-none select-none">
        {['Based on your jazz collection…', 'You might also enjoy…', 'Trending in your genres'].map(
          label => (
            <div
              key={label}
              className="h-14 rounded-xl bg-[--color-wax-surface] border border-[--color-wax-border] flex items-center px-4 text-sm text-[--color-wax-muted]"
            >
              {label}
            </div>
          ),
        )}
      </div>
    </div>
  )
}
