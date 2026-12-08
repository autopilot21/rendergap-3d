import React, { useState } from 'react'
import {
  GraduationCap,
  Monitor,
  Glasses,
  Cloud,
  Cpu,
} from 'lucide-react'

const PLATFORM_ICONS = [GraduationCap, Monitor, Glasses, Cloud]

export default function PlatformsSection({ t }) {
  const [activeIndex, setActiveIndex] = useState(0)
  const items = t.platforms.items
  const currentItem = items[activeIndex] || items[0]

  return (
    <section
      id="platforms"
      className="relative py-20 sm:py-28 lg:py-32 px-4 sm:px-6 lg:px-8 z-10 overflow-hidden scroll-mt-24"
    >
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-white/10 bg-white/[0.03] backdrop-blur-md text-xs font-semibold tracking-wider mb-5">
            <Cpu className="w-3.5 h-3.5 accent-text" aria-hidden="true" />
            <span className="text-slate-300">{t.platforms.pill}</span>
          </div>

          <h2 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight mb-4 leading-[1.15]">
            {t.platforms.title}
          </h2>

          <p className="text-slate-300/90 text-base sm:text-lg leading-relaxed">
            {t.platforms.subtitle}
          </p>

          {/* Supported Environments Strip */}
          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5 mt-7">
            {t.platforms.environments.map((envLabel, idx) => (
              <span
                key={idx}
                className="px-3.5 py-1.5 rounded-xl bg-white/[0.03] border border-white/10 text-xs font-semibold text-slate-200 backdrop-blur-md"
              >
                {envLabel}
              </span>
            ))}
          </div>
        </div>

        {/* Interactive Platform Explorer */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start lg:items-stretch">
          {/* Left: Environment Selector */}
          <div
            role="tablist"
            aria-label={t.platforms.title}
            className="lg:col-span-5 flex flex-col gap-3 min-w-0"
          >
            {items.map((item, index) => {
              const Icon = PLATFORM_ICONS[index] || Cpu
              const isSelected = activeIndex === index
              return (
                <button
                  key={index}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveIndex(index)}
                  className={`min-h-[68px] text-start p-4 sm:p-4.5 rounded-2xl border transition-[background-color,border-color,box-shadow] duration-200 cursor-pointer flex items-center justify-between gap-3 accent-focus ${
                    isSelected
                      ? 'glass-panel accent-panel-active'
                      : 'bg-[#080c18]/75 border-white/10 hover:bg-white/[0.04] hover:border-white/20 text-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className={`p-2.5 rounded-xl border shrink-0 ${
                        isSelected
                          ? 'accent-soft-chip'
                          : 'bg-white/[0.03] border-white/10 text-slate-400'
                      }`}
                    >
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-heading font-bold text-sm text-white truncate">
                        {item.title}
                      </div>
                      <div className="text-xs text-slate-400 mt-0.5 truncate">
                        {item.badge}
                      </div>
                    </div>
                  </div>
                  <div
                    aria-hidden="true"
                    className={`w-2 h-2 rounded-full shrink-0 ${
                      isSelected ? 'accent-dot' : 'bg-white/10'
                    }`}
                  />
                </button>
              )
            })}
          </div>

          {/* Right: Active Environment Architecture Panel */}
          <div className="lg:col-span-7 min-w-0 flex">
            <div
              role="tabpanel"
              className="w-full p-6 sm:p-8 lg:p-10 rounded-2xl sm:rounded-3xl glass-panel border accent-panel-active relative overflow-hidden flex flex-col justify-between"
            >
              <div className="relative z-10">
                <div className="flex flex-wrap items-center justify-between gap-2.5 mb-6">
                  <span className="text-xs font-bold px-3.5 py-1 rounded-full border accent-soft-chip">
                    {currentItem.badge}
                  </span>
                  <span className="text-xs font-mono text-slate-300 bg-white/[0.04] px-3 py-1 rounded-lg border border-white/10">
                    {t.platforms.badgeHeader}
                  </span>
                </div>

                <h3 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-white mb-4 font-heading leading-tight">
                  {currentItem.title}
                </h3>

                <p className="text-slate-300/90 text-sm sm:text-base leading-relaxed mb-8">
                  {currentItem.desc}
                </p>
              </div>

              {/* Architecture Metadata Grid */}
              <div className="relative z-10 grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 pt-6 border-t border-white/10">
                {currentItem.meta.map((entry, mIdx) => (
                  <div
                    key={mIdx}
                    className="p-3.5 sm:p-4 rounded-xl bg-white/[0.03] border border-white/10 min-w-0"
                  >
                    <div className="text-xs text-slate-400 mb-1 truncate">
                      {entry.label}
                    </div>
                    <div className="text-sm font-bold text-white truncate">
                      {entry.value}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
