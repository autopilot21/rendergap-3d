import React, { useState, useLayoutEffect, useEffect, useRef, useCallback } from 'react'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

import Navbar from './components/sections/Navbar'
import StoryShowcase from './components/sections/StoryShowcase'
import ContactSection from './components/sections/ContactSection'
import Footer from './components/sections/Footer'

import { DEFAULT_DOMAIN, getDomainTheme } from './data/domains'
import { translations } from './data/translations'
import { setAudioTrack } from './utils/audioManager'


gsap.registerPlugin(ScrollTrigger)

export default function App() {
  const [activeDomain, setActiveDomain] = useState(DEFAULT_DOMAIN)
  const [lang, setLang] = useState('en')
  const mainRef = useRef(null)
  const lenisRef = useRef(null)
  const scrollProgressRef = useRef(0)
  const mousePosRef = useRef({ x: 0, y: 0 })

  const t = translations[lang] || translations.en
  const theme = getDomainTheme(activeDomain)

  useEffect(() => {
    document.documentElement.dir = t.dir
    document.documentElement.lang = lang
    ScrollTrigger.refresh()
  }, [lang, t.dir])

  useLayoutEffect(() => {
    const root = document.documentElement
    Object.entries(theme.cssVars).forEach(([prop, value]) => {
      root.style.setProperty(prop, value)
    })
  }, [theme])

  // Initialize Lenis smooth scrolling synced with GSAP + ScrollTrigger
  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (prefersReducedMotion) {
      return undefined
    }

    const lenis = new Lenis({
      duration: 1.15,
      easing: (x) => Math.min(1, 1.001 - Math.pow(2, -10 * x)),
      smoothWheel: true,
      touchMultiplier: 1.15,
    })

    lenisRef.current = lenis
    lenis.on('scroll', ScrollTrigger.update)

    const tick = (time) => {
      lenis.raf(time * 1000)
    }

    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)

    return () => {
      gsap.ticker.remove(tick)
      lenis.destroy()
      lenisRef.current = null
    }
  }, [])

  // Smooth anchor scrolling via Lenis
  useEffect(() => {
    const handleAnchorClick = (event) => {
      const anchor = event.target.closest('a[href^="#"]')
      if (!anchor) return
      const hash = anchor.getAttribute('href')
      if (!hash || hash === '#') return
      const targetEl = document.querySelector(hash)
      if (!targetEl) return

      if (lenisRef.current) {
        event.preventDefault()
        lenisRef.current.scrollTo(targetEl, { offset: -52 })
      }
    }

    document.addEventListener('click', handleAnchorClick)
    return () => document.removeEventListener('click', handleAnchorClick)
  }, [])

  // Subtle pointer parallax ref for 3D scene
  useEffect(() => {
    const handleMouseMove = (e) => {
      mousePosRef.current = {
        x: (e.clientX / window.innerWidth) * 2 - 1,
        y: -(e.clientY / window.innerHeight) * 2 + 1,
      }
    }

    window.addEventListener('mousemove', handleMouseMove, { passive: true })
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [])

  const handleScrollDomainChange = useCallback((domainId) => {
    setActiveDomain((prev) => {
      if (prev === domainId) return prev
      setAudioTrack(domainId)
      return domainId
    })
  }, [])

  const handleSelectDomain = useCallback((domainId, options = { scroll: true }) => {
    setActiveDomain(domainId)
    setAudioTrack(domainId)

    if (options?.scroll !== false) {
      const targetSelector = domainId === 'education' ? '#hero' : `#domain-${domainId}`
      const targetEl = document.querySelector(targetSelector)
      if (targetEl) {
        if (lenisRef.current) {
          lenisRef.current.scrollTo(targetEl, { offset: -52 })
        } else {
          targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }
      }
    }
  }, [])

  const handleToggleLang = () => {
    setLang((prev) => (prev === 'en' ? 'ar' : 'en'))
  }

  return (
    <div
      ref={mainRef}
      style={theme.cssVars}
      className="relative min-h-screen bg-black text-[#f5f5f7] overflow-x-clip w-full max-w-full"
    >
      <a href="#main-content" className="skip-link">
        {t.skipToContent}
      </a>

      <div className="relative z-10 flex flex-col min-h-screen w-full max-w-full overflow-x-clip">
        <Navbar
          activeTrack={activeDomain}
          onSelectTrack={handleSelectDomain}
          lang={lang}
          onToggleLang={handleToggleLang}
          t={t}
        />

        <main id="main-content" className="flex-grow w-full max-w-full">
          <StoryShowcase
            activeDomain={activeDomain}
            onSelectDomain={handleSelectDomain}
            onScrollDomainChange={handleScrollDomainChange}
            scrollProgressRef={scrollProgressRef}
            mousePosRef={mousePosRef}
            lang={lang}
            t={t}
          />

          <ContactSection
            activeTrack={activeDomain}
            lang={lang}
            t={t}
          />
        </main>

        <Footer
          onSelectTrack={handleSelectDomain}
          t={t}
        />
      </div>
    </div>
  )
}
