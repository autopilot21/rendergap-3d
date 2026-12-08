import React, { useState } from 'react'
import { DOMAIN_ORDER } from '../../data/domains'

export default function Footer({ onSelectTrack, t }) {
  const [logoError, setLogoError] = useState(false)

  return (
    <footer className="relative bg-[#0a0a0c] border-t border-white/[0.08] z-20 py-14 px-6 sm:px-10">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8 pb-8 border-b border-white/[0.08]">
          <div className="flex items-center gap-2.5">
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
              className="font-display font-semibold text-base text-[#f5f5f7] tracking-tight"
            >
              RenderGap
            </span>
          </div>

          <nav
            aria-label={t.footer.tracksTitle}
            className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-neutral-400"
          >
            {DOMAIN_ORDER.map((domainId) => (
              <button
                key={domainId}
                type="button"
                onClick={() => onSelectTrack && onSelectTrack(domainId)}
                className="hover:text-white transition-colors duration-150 cursor-pointer accent-focus rounded"
              >
                {t.tracks[domainId]?.fullName}
              </button>
            ))}
            <a
              href={`mailto:${t.footer.emailDisplay}`}
              className="hover:text-white transition-colors duration-150 accent-focus rounded"
            >
              {t.footer.emailDisplay}
            </a>
          </nav>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-neutral-500">
          <div>{t.footer.copyright}</div>
          <div className="max-w-xl sm:text-end">{t.footer.disclaimer}</div>
        </div>
      </div>
    </footer>
  )
}
