import React from 'react'
import { ArrowRight, ArrowLeft, Sparkles } from 'lucide-react'
import TrackPillBar from '../ui/TrackPillBar'

export default function HeroSection({
  activeTrack,
  onSelectTrack,
  lang,
  t,
}) {
  const isRtl = lang === 'ar'
  const trackData = t.tracks[activeTrack] || t.tracks.education
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight

  return (
    <section
      id="hero"
      className="relative min-h-[100svh] flex flex-col justify-center pt-24 pb-14 sm:pt-28 sm:pb-20 px-4 sm:px-6 lg:px-8 z-10"
    >
      <div className="max-w-7xl mx-auto w-full">
        {/* Track Selector Bar */}
        <div className="flex justify-center lg:justify-start mb-7 sm:mb-9">
          <TrackPillBar
            activeTrack={activeTrack}
            onSelectTrack={onSelectTrack}
            tracksData={t.tracks}
            variant="hero"
            align="start"
            ariaLabel={t.hero.trackSwitchLabel}
          />
        </div>

        {/* Editorial Split Stage: Copy (7 cols) + Open 3D Studio Frame (5 cols) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-12 mb-12 sm:mb-16">
          <div className="lg:col-span-7 text-center lg:text-start relative">
            {/* Subtle mobile readability veil */}
            <div
              aria-hidden="true"
              className="lg:hidden absolute -inset-4 rounded-3xl bg-[#05070f]/55 backdrop-blur-[2px] -z-10 pointer-events-none"
            />

            {/* Eyebrow Studio Line */}
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full border border-white/10 bg-white/[0.03] backdrop-blur-md mb-5">
              <span className="w-2 h-2 rounded-full accent-dot shrink-0" aria-hidden="true" />
              <span className="text-[11px] sm:text-xs font-medium text-slate-300 tracking-wide">
                {t.hero.companyLine}
              </span>
            </div>

            <h1 className="text-[2rem] sm:text-5xl lg:text-[3.5rem] xl:text-[3.85rem] font-extrabold tracking-tight text-white mb-5 leading-[1.12]">
              <span className="accent-gradient-text">
                {trackData.titleHighlight}
              </span>{' '}
              <span className="text-slate-100 font-bold">{trackData.titleRest}</span>
            </h1>

            <p className="text-base sm:text-lg text-slate-300/90 max-w-2xl mx-auto lg:mx-0 mb-8 leading-relaxed">
              {trackData.description}
            </p>

            {/* Primary & Secondary Actions */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 sm:gap-4">
              <a
                href="#contact"
                className="w-full sm:w-auto min-h-[48px] px-7 py-3 rounded-xl font-bold text-sm tracking-wide hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.985] flex items-center justify-center gap-2 cursor-pointer accent-focus accent-bg"
              >
                <span>{t.hero.ctaPrimary}</span>
                <ArrowIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
              </a>

              <a
                href="#solutions"
                className="w-full sm:w-auto min-h-[48px] px-6 py-3 rounded-xl font-semibold text-sm text-slate-200 glass-panel border border-white/15 hover:border-white/30 hover:text-white transition-[transform,border-color,color] duration-150 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.985] flex items-center justify-center cursor-pointer accent-focus"
              >
                <span>{t.hero.ctaSecondary}</span>
              </a>
            </div>
          </div>

          {/* Open 3D Studio Focal Viewport (Desktop) */}
          <div
            aria-hidden="true"
            className="hidden lg:flex lg:col-span-5 relative min-h-[380px] xl:min-h-[420px] items-end justify-end pointer-events-none select-none"
          >
            <div className="absolute inset-0 rounded-3xl border border-white/[0.06] bg-gradient-to-b from-white/[0.02] to-transparent">
              <span className="absolute top-3 left-3 w-4 h-4 border-t border-l border-white/25 rounded-tl-md" />
              <span className="absolute top-3 right-3 w-4 h-4 border-t border-r border-white/25 rounded-tr-md" />
              <span className="absolute bottom-3 left-3 w-4 h-4 border-b border-l border-white/25 rounded-bl-md" />
              <span className="absolute bottom-3 right-3 w-4 h-4 border-b border-r border-white/25 rounded-br-md" />
            </div>

            <div className="relative m-5 px-4 py-2.5 rounded-2xl glass-panel border border-white/10 flex items-center gap-3">
              <div className="p-2 rounded-lg bg-white/[0.04] border border-white/10 accent-text">
                <Sparkles className="w-4 h-4" />
              </div>
              <div className="text-start">
                <div className="text-[11px] font-medium text-slate-400">
                  {trackData.badge}
                </div>
                <div className="text-xs font-bold text-white">
                  {trackData.fullName}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 4-Column Delivery Specs Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {trackData.specs.map((spec, idx) => (
            <div
              key={idx}
              className="group p-4 sm:p-5 rounded-2xl glass-panel border accent-card hover:-translate-y-0.5 min-w-0"
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-xs font-medium text-slate-400 truncate">
                  {spec.label}
                </span>
                <span className="text-[11px] font-mono text-slate-500 tabular-nums">
                  0{idx + 1}
                </span>
              </div>
              <div className="font-heading font-bold text-base sm:text-[17px] text-white tracking-tight tabular-nums">
                {spec.value}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
