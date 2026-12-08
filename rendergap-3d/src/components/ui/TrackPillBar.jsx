import React from 'react'
import { DOMAIN_ORDER, DOMAINS } from '../../data/domains'

/**
 * Accessible, data-driven 6-domain selector bar backed by CSS theme variables.
 */
export default function TrackPillBar({
  activeTrack,
  onSelectTrack,
  tracksData,
  variant = 'hero',
  ariaLabel = 'Software domains',
  align = 'center',
}) {
  const layoutClass =
    align === 'start'
      ? 'grid grid-cols-2 sm:inline-flex sm:flex-wrap items-center justify-start gap-1.5 w-full sm:w-auto max-w-full'
      : 'grid grid-cols-2 sm:inline-flex sm:flex-wrap items-center justify-center gap-1.5 w-full sm:w-auto max-w-full'

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`p-1.5 glass-panel rounded-2xl border border-white/10 ${layoutClass}`}
    >
      {DOMAIN_ORDER.map((trackId) => {
        const theme = DOMAINS[trackId]
        const Icon = theme.icon
        const trackCopy = tracksData[trackId]
        const isActive = activeTrack === trackId

        const activeStyles =
          variant === 'tabs' ? 'accent-tab-active' : 'accent-pill-active border'

        return (
          <button
            key={trackId}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelectTrack(trackId)}
            className={`min-h-[42px] flex items-center justify-center gap-2 px-3 sm:px-3.5 py-2 rounded-xl font-semibold text-xs sm:text-[13px] border transition-[transform,background-color,border-color,color,box-shadow] duration-200 cursor-pointer accent-focus active:scale-[0.985] ${
              isActive
                ? activeStyles
                : 'border-transparent text-slate-300/90 hover:text-white hover:bg-white/[0.05]'
            }`}
          >
            <Icon
              className={`w-4 h-4 shrink-0 ${
                isActive
                  ? variant === 'tabs'
                    ? 'text-current'
                    : 'accent-text'
                  : 'text-slate-400'
              }`}
              aria-hidden="true"
            />
            <span className="truncate">
              {variant === 'hero' ? trackCopy?.label : trackCopy?.fullName}
            </span>
          </button>
        )
      })}
    </div>
  )
}
