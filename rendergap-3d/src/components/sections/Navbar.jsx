import React, { useState } from 'react'
import {
  Menu,
  X,
  Volume2,
  VolumeX,
  Languages,
} from 'lucide-react'
import { DOMAIN_ORDER } from '../../data/domains'
import { toggleMute, setAudioTrack } from '../../utils/audioManager'

export default function Navbar({
  activeTrack,
  onSelectTrack,
  lang,
  onToggleLang,
  t,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [audioActive, setAudioActive] = useState(false)
  const [logoError, setLogoError] = useState(false)

  const isRtl = lang === 'ar'

  const switchDomain = (domainId) => {
    onSelectTrack(domainId)
    setAudioTrack(domainId)
  }

  const handleAudioToggle = () => {
    const active = toggleMute()
    setAudioActive(active)
  }

  return (
    <header className="fixed top-0 left-0 right-0 z-50 h-[52px] bg-black/75 backdrop-blur-xl border-b border-white/[0.08]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center justify-between gap-4">
        {/* Minimal Brand Mark + Wordmark */}
        <a
          href="#hero"
          onClick={(e) => {
            e.preventDefault()
            switchDomain('education')
          }}
          className="flex items-center gap-2 shrink-0 rounded-full accent-focus"
        >
          {!logoError && (
            <img
              src="/logo.png"
              alt="RenderGap"
              width={22}
              height={22}
              onError={() => setLogoError(true)}
              className="w-[22px] h-[22px] object-contain"
            />
          )}
          <span
            translate="no"
            className="font-display font-semibold text-[15px] tracking-tight text-[#f5f5f7] whitespace-nowrap"
          >
            RenderGap
          </span>
        </a>

        {/* Apple-style Domain Quick-Links */}
        <nav
          aria-label={isRtl ? 'التنقل الرئيسي' : 'Primary navigation'}
          className="hidden lg:flex items-center gap-6 text-[12px] font-normal"
        >
          {DOMAIN_ORDER.map((domainId) => {
            const isActive = activeTrack === domainId
            return (
              <button
                key={domainId}
                type="button"
                onClick={() => switchDomain(domainId)}
                className={`py-1 transition-colors duration-200 whitespace-nowrap cursor-pointer accent-focus rounded-full ${
                  isActive
                    ? 'text-white font-medium'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                {t.tracks[domainId]?.label}
              </button>
            )
          })}
        </nav>

        {/* Minimal Action Controls */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Ambient Audio Toggle (Muted by Default) */}
          <button
            type="button"
            onClick={handleAudioToggle}
            aria-label={t.nav.audioTooltip}
            aria-pressed={audioActive}
            className={`h-8 w-8 rounded-full flex items-center justify-center transition-colors duration-150 cursor-pointer accent-focus ${
              audioActive
                ? 'text-emerald-400 bg-white/[0.08]'
                : 'text-neutral-400 hover:text-white hover:bg-white/[0.06]'
            }`}
          >
            {audioActive ? (
              <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
            )}
          </button>

          {/* Language Switcher (AR / EN) */}
          <button
            type="button"
            onClick={onToggleLang}
            aria-label={t.nav.langLabel}
            className="h-8 px-2.5 rounded-full text-neutral-300 hover:text-white hover:bg-white/[0.06] text-[12px] font-medium transition-colors duration-150 flex items-center gap-1.5 cursor-pointer accent-focus"
          >
            <Languages className="w-3.5 h-3.5 accent-text shrink-0" aria-hidden="true" />
            <span>{t.nav.langToggle}</span>
          </button>

          {/* Minimal Pill Contact CTA */}
          <a
            href="#contact"
            className="hidden sm:inline-flex h-7 items-center px-3.5 rounded-full text-[12px] font-medium cursor-pointer shrink-0 accent-focus accent-pill-btn"
          >
            {t.nav.contactCta}
          </a>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="lg:hidden h-8 w-8 rounded-full text-neutral-300 hover:text-white hover:bg-white/[0.06] flex items-center justify-center cursor-pointer accent-focus"
            aria-label={isRtl ? 'فتح قائمة التنقل' : 'Toggle navigation menu'}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
          >
            {mobileMenuOpen ? (
              <X className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Menu className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Clean Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          id="mobile-nav-drawer"
          className="lg:hidden border-b border-white/[0.08] bg-black/95 backdrop-blur-2xl px-6 py-6 overscroll-contain max-h-[calc(100vh-52px)] overflow-y-auto"
        >
          <nav className="max-w-md mx-auto flex flex-col gap-1">
            {DOMAIN_ORDER.map((domainId) => {
              const isSelected = activeTrack === domainId
              return (
                <button
                  key={domainId}
                  type="button"
                  onClick={() => {
                    switchDomain(domainId)
                    setMobileMenuOpen(false)
                  }}
                  className={`min-h-[44px] px-3 text-start text-base font-medium rounded-xl transition-colors cursor-pointer flex items-center justify-between ${
                    isSelected ? 'text-white bg-white/[0.06]' : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  <span>{t.tracks[domainId]?.fullName}</span>
                  {isSelected && <span className="w-1.5 h-1.5 rounded-full accent-dot" />}
                </button>
              )
            })}

            <div className="h-px bg-white/[0.08] my-3" />

            <a
              href="#contact"
              onClick={() => setMobileMenuOpen(false)}
              className="min-h-[44px] w-full rounded-full font-medium flex items-center justify-center text-sm accent-pill-btn"
            >
              {t.nav.contactCta}
            </a>
          </nav>
        </div>
      )}
    </header>
  )
}
