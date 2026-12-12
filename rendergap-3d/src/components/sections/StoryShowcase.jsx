import React, { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ChevronRight, ChevronLeft } from 'lucide-react'
import Scene3D from '../3d/Scene3D'
import { DOMAIN_ORDER } from '../../data/domains'

gsap.registerPlugin(ScrollTrigger)

const MOBILE_CHAPTER_ORDER_CLASSES = [
  'order-1 lg:order-none',
  'order-3 lg:order-none',
  'order-4 lg:order-none',
  'order-5 lg:order-none',
  'order-6 lg:order-none',
  'order-7 lg:order-none',
]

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

        ScrollTrigger.create({
          trigger: chapterEl,
          start: () => window.innerWidth < 1024
            ? 'top 25%'
            : 'top 55%',
          end: () => window.innerWidth < 1024
            ? 'bottom 25%'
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
  }, [onScrollDomainChange, scrollProgressRef])

  return (
    <div ref={containerRef} className="relative w-full flex flex-col lg:block">
      {/* Unboxed Floating 3D Hologram Globe Stage:
          - Mobile (< lg): stacked cleanly below Education Hero copy (order-2, zero overlap)
          - Desktop (>= lg): sticky right/end 50% floating above alternating #000/#0a0a0c bands (z-20) */}
      <div className="order-2 relative w-full h-[300px] sm:h-[360px] bg-black pointer-events-none select-none lg:order-none lg:bg-transparent lg:absolute lg:inset-y-0 lg:end-0 lg:w-1/2 lg:h-auto lg:z-20">
        <div className="relative w-full h-full lg:sticky lg:top-[52px] lg:h-[calc(100vh-52px)] flex items-center justify-center overflow-hidden">
          <div
            aria-hidden="true"
            className="absolute inset-0 accent-ambient-glow opacity-0 pointer-events-none"
          />
          <Scene3D
            activeDomain={activeDomain}
            scrollProgressRef={scrollProgressRef}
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

      {/* 6 Sequential Full-Viewport Chapters (#000000 and #0a0a0c alternating) */}
      <div className="contents lg:block lg:relative lg:z-10">
        {DOMAIN_ORDER.map((domainId, index) => {
          const copy = t.tracks[domainId]
          const isHero = index === 0
          const isEven = index % 2 === 1
          const HeadingTag = isHero ? 'h1' : 'h2'
          const orderClass = MOBILE_CHAPTER_ORDER_CLASSES[index] || ''

          return (
            <section
              key={domainId}
              id={isHero ? 'hero' : `domain-${domainId}`}
              data-story-domain={domainId}
              className={`${orderClass} relative flex items-center px-6 sm:px-10 lg:px-12 scroll-mt-[52px] transition-colors duration-500 ${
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
            </section>
          )
        })}
      </div>
    </div>
  )
}
