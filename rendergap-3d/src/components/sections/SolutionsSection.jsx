import React from 'react'
import {
  BookOpen,
  FlaskConical,
  Tablet,
  ClipboardCheck,
  Building2,
  Glasses,
  ShieldCheck,
  Users,
  Gamepad2,
  Tv,
  Cpu,
  Radio,
  Briefcase,
  Database,
  Usb,
  RefreshCw,
  LayoutDashboard,
  Webhook,
  Workflow,
  Cloud,
  Ruler,
  Palette,
  Sun,
  Layers,
  ArrowRight,
  ArrowLeft,
} from 'lucide-react'
import TrackPillBar from '../ui/TrackPillBar'

const TRACK_CARD_ICONS = {
  education: [BookOpen, FlaskConical, Tablet, ClipboardCheck],
  vr: [Building2, Glasses, ShieldCheck, Users],
  arcade: [Gamepad2, Radio, Tv, Cpu],
  desktop: [Briefcase, Database, Usb, RefreshCw],
  custom: [LayoutDashboard, Webhook, Workflow, Cloud],
  architecture: [Building2, Palette, Sun, Ruler],
}

export default function SolutionsSection({
  activeTrack,
  onSelectTrack,
  lang,
  t,
}) {
  const isRtl = lang === 'ar'
  const trackData = t.tracks[activeTrack] || t.tracks.education
  const activeIcons = TRACK_CARD_ICONS[activeTrack] || TRACK_CARD_ICONS.education
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight

  return (
    <section
      id="solutions"
      className="relative py-20 sm:py-28 lg:py-32 px-4 sm:px-6 lg:px-8 z-10 scroll-mt-24"
    >
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-white/10 bg-white/[0.03] backdrop-blur-md text-xs font-semibold tracking-wider mb-5">
            <Layers className="w-3.5 h-3.5 accent-text" aria-hidden="true" />
            <span className="text-slate-300">{t.solutions.pill}</span>
          </div>

          <h2 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight mb-4 leading-[1.15]">
            {t.solutions.title}{' '}
            <span className="accent-text">{trackData.fullName}</span>
          </h2>

          <p className="text-slate-300/90 text-base sm:text-lg leading-relaxed">
            {t.solutions.subtitle}
          </p>

          {/* Track Selector Tabs */}
          <div className="flex justify-center mt-8 sm:mt-10">
            <TrackPillBar
              activeTrack={activeTrack}
              onSelectTrack={onSelectTrack}
              tracksData={t.tracks}
              variant="tabs"
              ariaLabel={t.hero.trackSwitchLabel}
            />
          </div>
        </div>

        {/* 2x2 Capabilities Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 lg:gap-7">
          {trackData.cards.map((card, idx) => {
            const Icon = activeIcons[idx] || Layers
            return (
              <article
                key={`${activeTrack}-${idx}`}
                className="group relative p-6 sm:p-8 lg:p-9 rounded-2xl sm:rounded-3xl glass-panel border accent-card hover:-translate-y-0.5 flex flex-col justify-between min-w-0 overflow-hidden"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-6">
                    <div className="flex items-center gap-3">
                      <div className="p-3 rounded-2xl bg-white/[0.04] border border-white/10 accent-text shrink-0">
                        <Icon className="w-5 h-5 sm:w-6 sm:h-6" aria-hidden="true" />
                      </div>
                      <span className="text-xs font-mono text-slate-500 tabular-nums">
                        0{idx + 1}
                      </span>
                    </div>
                    <span className="text-xs font-semibold px-3 py-1 rounded-full border accent-soft-chip">
                      {card.tag}
                    </span>
                  </div>

                  <h3 className="text-lg sm:text-xl lg:text-2xl font-bold text-white mb-3 leading-snug">
                    {card.title}
                  </h3>

                  <p className="text-slate-300/85 text-sm sm:text-base leading-relaxed mb-7">
                    {card.desc}
                  </p>
                </div>

                <div>
                  <div className="h-px bg-white/10 mb-4" />
                  <a
                    href="#contact"
                    className="inline-flex min-h-[44px] items-center gap-2 text-xs sm:text-sm font-semibold text-slate-300 hover:text-white transition-colors duration-150 rounded-lg accent-focus"
                  >
                    <span>{t.solutions.exploreLink}</span>
                    <ArrowIcon
                      className={`w-4 h-4 transition-transform duration-150 accent-text ${
                        isRtl ? 'group-hover:-translate-x-0.5' : 'group-hover:translate-x-0.5'
                      }`}
                      aria-hidden="true"
                    />
                  </a>
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
