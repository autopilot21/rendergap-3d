import React, { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ChevronRight, ChevronLeft } from 'lucide-react'
import Scene3D from '../3d/Scene3D'
import { DOMAIN_ORDER } from '../../data/domains'

gsap.registerPlugin(ScrollTrigger)

export default function StoryShowcase({
  activeDomain,
  onSelectDomain,
  onScrollDomainChange,
  scrollProgressRef,
  mousePosRef,
  lang,
  t,
}) {
  const containerRef = useRef(null)
  const vrProgressRef = useRef(0)
  const [isMobile, setIsMobile] = useState(() =>
    window.matchMedia('(max-width: 1023px)').matches
  )

  useEffect(() => {
    const media = window.matchMedia('(max-width: 1023px)')
    const update = () => setIsMobile(media.matches)
    media.addEventListener('change', update)
    update()
    return () => media.removeEventListener('change', update)
  }, [])
  const [visibleStages, setVisibleStages] = useState({})
  useEffect(() => {
    if (!isMobile || !containerRef.current) return
    const stages = [...containerRef.current.querySelectorAll('[data-mobile-stage]')]
    const observer = new IntersectionObserver((entries) => {
      setVisibleStages(previous => {
        const next = { ...previous }
        entries.forEach(entry => {
          const domain = entry.target.dataset.mobileStage

next[domain] = domain === 'vr'
  ? entry.intersectionRatio >= 0.7
  : entry.isIntersecting
        })
        return next
      })
    }, { threshold: [0, 0.7] })
    stages.forEach(el => observer.observe(el))
    return () => observer.disconnect()
  }, [isMobile])
  const isRtl = lang === 'ar'
  const ChevronIcon = isRtl ? ChevronLeft : ChevronRight

  useEffect(() => {
    const rootEl = containerRef.current
    if (!rootEl) return

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const ctx = gsap.context(() => {
      const chapters = gsap.utils.toArray('[data-story-domain]', rootEl)

      chapters.forEach((chapterEl) => {
        const domainId = chapterEl.getAttribute('data-story-domain')
        if (domainId === 'vr' && !isMobile) {
          ScrollTrigger.create({
            trigger: chapterEl,
            start: 'top 55%',
            end: 'bottom 45%',
            invalidateOnRefresh: true,
            onUpdate: (self) => { vrProgressRef.current = self.progress },
            onRefresh: (self) => { vrProgressRef.current = self.progress },
          })
        }

        ScrollTrigger.create({
          trigger: chapterEl,
          start: () => window.innerWidth < 1024
            ? 'top 55%'
            : 'top 55%',
          end: () => window.innerWidth < 1024
            ? 'bottom 55%'
            : 'bottom 45%',
          onToggle: (self) => {
            if (self.isActive) {
              onScrollDomainChange(domainId)
            }
          },
        })

        const copyEl = chapterEl.querySelector('[data-story-copy]')
        if (!prefersReducedMotion && domainId !== 'education' && copyEl) {
          gsap.fromTo(
            copyEl,
            { y: 20, opacity: 0.4 },
            {
              y: 0,
              opacity: 1,
              duration: 0.7,
              ease: 'power2.out',
              clearProps: 'transform',
              scrollTrigger: {
                trigger: chapterEl,
                start: 'top 80%',
                once: true,
              },
            }
          )
        }
      })

      ScrollTrigger.create({
        trigger: rootEl,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        onUpdate: (self) => {
          if (scrollProgressRef) {
            scrollProgressRef.current = self.progress
          }
        },
      })
    }, containerRef)

    ScrollTrigger.refresh()
    let cancelled = false
    let rafId = null

    const scheduleRefresh = () => {
      if (cancelled || rafId !== null) return
      rafId = requestAnimationFrame(() => {
        rafId = null
        if (!cancelled) ScrollTrigger.refresh()
      })
    }

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(scheduleRefresh)
        : null
    if (resizeObserver) {
      resizeObserver.observe(rootEl)
    }

    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(scheduleRefresh)
    }

    return () => {
      cancelled = true
      if (rafId !== null) cancelAnimationFrame(rafId)
      if (resizeObserver) resizeObserver.disconnect()
      ctx.revert()
    }
  }, [onScrollDomainChange, scrollProgressRef, isMobile])

  return (
    <div ref={containerRef} className="relative w-full flex flex-col lg:block">
      {!isMobile && (
      <div className="pointer-events-none select-none lg:absolute lg:inset-y-0 lg:end-0 lg:w-1/2 lg:h-auto lg:z-20">
        <div className="relative w-full h-full lg:sticky lg:top-[52px] lg:h-[calc(100vh-52px)] flex items-center justify-center overflow-hidden">
          <div
            aria-hidden="true"
            className="absolute inset-0 accent-ambient-glow opacity-0 pointer-events-none"
          />
          <Scene3D
            activeDomain={activeDomain}
            scrollProgressRef={scrollProgressRef}
            vrProgressRef={vrProgressRef}
            mousePosRef={mousePosRef}
          />
          {activeDomain === 'education' && (
            <div
              aria-hidden="true"
              className="absolute inset-0 z-10 pointer-events-none hidden lg:block"
            >
              {/* Top HUD */}
              <div className="absolute top-[15%] start-[10%]">
                <div className="w-12 h-px bg-cyan-400/50 mb-3" />

                <p className="text-[12px] font-mono tracking-[0.25em] text-cyan-400/90">
                  {isRtl ? 'شبكة التعليم العالمية' : 'GLOBAL LEARNING NETWORK'}
                </p>

                <p className="text-[10px] font-mono tracking-widest text-cyan-400/60 mt-2">
                  01 / EDUCATION
                </p>
              </div>

              {/* Bottom HUD */}
              <div className="absolute bottom-[15%] end-[10%] text-end">
                <p className="text-[10px] font-mono tracking-[0.2em] text-cyan-400/70">
                  {isRtl ? 'بيئة تعليمية تفاعلية' : 'INTERACTIVE LEARNING'}
                </p>

                <div className="flex items-center justify-end gap-2 mt-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />

                  <span className="text-[9px] font-mono tracking-widest text-cyan-400/50">
                    3D EXPERIENCE
                  </span>
                </div>

                <div className="w-16 h-px bg-cyan-400/50 mt-3 ms-auto" />
              </div>
            </div>
          )}
        </div>
      </div>
      )}

      {/* 6 Sequential Full-Viewport Chapters (#000000 and #0a0a0c alternating) */}
      <div className="contents lg:block lg:relative lg:z-10">
        {DOMAIN_ORDER.map((domainId, index) => {
          const copy = t.tracks[domainId]
          const isHero = index === 0
          const isEven = index % 2 === 1
          const HeadingTag = isHero ? 'h1' : 'h2'

          return (
            <section
              key={domainId}
              id={isHero ? 'hero' : `domain-${domainId}`}
              data-story-domain={domainId}
              className={`relative flex flex-col lg:flex-row items-center px-6 sm:px-10 lg:px-12 scroll-mt-[52px] transition-colors duration-500 ${
                isHero
                  ? 'min-h-0 pt-20 pb-0 sm:pt-24 sm:pb-0 lg:min-h-[100svh] lg:py-32'
                  : 'min-h-0 lg:min-h-[100svh] py-16 sm:py-20 lg:py-32'
              } ${isEven ? 'bg-[#0a0a0c]' : 'bg-[#000000]'}`}
            >
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none opacity-45 accent-ambient-glow"
              />

              <div className="relative max-w-7xl mx-auto w-full">
                {/* Copy occupies start 50% on desktop so 3D globe never overlaps text */}
                <div
                  data-story-copy
                  className="w-full lg:w-1/2 lg:pe-14 text-center lg:text-start"
                >
                  <p className="text-xs sm:text-sm font-medium tracking-wide accent-text mb-4">
                    {copy.eyebrow}
                  </p>

                  <HeadingTag
                    className={
                      isHero
                        ? 'font-display font-semibold text-[#f5f5f7] text-[2.45rem] sm:text-6xl lg:text-[4.25rem] leading-[1.05] tracking-[-0.03em] mb-6'
                        : 'font-display font-semibold text-[#f5f5f7] text-[2.15rem] sm:text-5xl lg:text-[3.5rem] leading-[1.07] tracking-[-0.03em] mb-5'
                    }
                  >
                    {copy.headline}
                  </HeadingTag>

                  {isMobile && domainId === 'vr' && (
                    <div data-mobile-stage="vr" className="relative w-full h-[360px] sm:h-[440px] overflow-hidden pointer-events-none select-none">
                      <Scene3D activeDomain="vr" scrollProgressRef={scrollProgressRef} vrProgressRef={vrProgressRef} mousePosRef={mousePosRef} paused={!visibleStages.vr} />
                    </div>
                  )}

                  <p className="text-base sm:text-lg lg:text-xl text-[#a1a1aa] font-normal leading-relaxed max-w-lg mx-auto lg:mx-0 mb-9">
                    {copy.subtitle}
                  </p>

                  <div className="flex items-center justify-center lg:justify-start">
                    {isHero ? (
                      <button
                        type="button"
                        onClick={() => onSelectDomain('vr')}
                        className="min-h-[44px] px-7 py-2.5 rounded-full text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer accent-focus accent-pill-btn"
                      >
                        <span>{copy.cta}</span>
                        <ChevronIcon className="w-4 h-4" aria-hidden="true" />
                      </button>
                    ) : (
                      <a
                        href={copy.ctaHref}
                        className="min-h-[44px] px-6 py-2.5 rounded-full text-sm font-medium inline-flex items-center gap-1.5 border border-white/15 text-[#f5f5f7] hover:bg-white/[0.06] hover:border-white/30 transition-colors duration-200 cursor-pointer accent-focus"
                      >
                        <span>{copy.cta}</span>
                        <ChevronIcon className="w-4 h-4 accent-text" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </div>
              </div>


              {isMobile && domainId === 'education' && (
                <div data-mobile-stage="education" className="relative w-[calc(100%_+_3rem)] sm:w-[calc(100%_+_5rem)] h-[340px] sm:h-[400px] overflow-hidden pointer-events-none select-none">
                  <Scene3D activeDomain="education" scrollProgressRef={scrollProgressRef} mousePosRef={mousePosRef} paused={!visibleStages.education} />
                </div>
              )}

            </section>
          )
        })}
      </div>
    </div>
  )
}
