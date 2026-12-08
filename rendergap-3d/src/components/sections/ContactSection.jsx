import React, { useState } from 'react'
import { CheckCircle2, RefreshCw, ChevronRight, ChevronLeft } from 'lucide-react'

export default function ContactSection({ activeTrack, lang, t }) {
  const isRtl = lang === 'ar'
  const labels = t.contact.labels
  const ChevronIcon = isRtl ? ChevronLeft : ChevronRight

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    trackOverride: null,
    message: '',
  })

  const [submitted, setSubmitted] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const selectedTrack = formData.trackOverride ?? activeTrack

  const handleChange = (e) => {
    const { name, value } = e.target
    if (name === 'track') {
      setFormData((prev) => ({ ...prev, trackOverride: value }))
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }))
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    setIsSubmitting(true)

    setTimeout(() => {
      setIsSubmitting(false)
      setSubmitted(true)
    }, 450)
  }

  const resetForm = () => {
    setSubmitted(false)
    setFormData({
      name: '',
      email: '',
      phone: '',
      trackOverride: null,
      message: '',
    })
  }

  const inputBaseClass =
    'w-full min-h-[48px] bg-[#0a0a0c] border border-white/[0.1] hover:border-white/20 rounded-xl text-sm text-[#f5f5f7] placeholder-neutral-500 transition-colors duration-150 accent-focus'

  return (
    <section
      id="contact"
      className="relative bg-black py-28 sm:py-36 px-6 sm:px-10 z-20 scroll-mt-[52px]"
    >
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-12 sm:mb-16">
          <p className="text-xs sm:text-sm font-medium accent-text mb-3">
            {t.contact.pill}
          </p>
          <h2 className="font-display font-semibold text-3xl sm:text-5xl text-[#f5f5f7] tracking-[-0.03em] leading-[1.08] mb-4">
            {t.contact.title}
          </h2>
          <p className="text-base sm:text-lg text-[#a1a1aa] leading-relaxed">
            {t.contact.subtitle}
          </p>
        </div>

        <div
          aria-live="polite"
          className="apple-glass rounded-3xl p-6 sm:p-10"
        >
          {submitted ? (
            <div className="text-center py-8 px-2">
              <div className="w-14 h-14 rounded-full bg-emerald-500/15 text-emerald-400 mx-auto flex items-center justify-center mb-5">
                <CheckCircle2 className="w-7 h-7" aria-hidden="true" />
              </div>

              <h3 className="font-display font-semibold text-2xl sm:text-3xl text-[#f5f5f7] mb-3">
                {t.contact.success.title}
              </h3>

              <p className="text-[#a1a1aa] max-w-md mx-auto mb-8 text-sm sm:text-base leading-relaxed">
                {t.contact.success.desc}
              </p>

              <button
                type="button"
                onClick={resetForm}
                className="min-h-[44px] inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-white/[0.08] hover:bg-white/[0.14] text-[#f5f5f7] font-medium text-sm transition-colors duration-150 cursor-pointer accent-focus"
              >
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
                <span>{t.contact.success.reset}</span>
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="contact-name"
                    className="block text-xs font-medium text-neutral-300 mb-2 cursor-pointer"
                  >
                    {labels.name}
                  </label>
                  <input
                    id="contact-name"
                    required
                    type="text"
                    name="name"
                    autoComplete="organization"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder={labels.namePlaceholder}
                    className={`${inputBaseClass} px-4 py-3 ${isRtl ? 'text-right' : 'text-left'}`}
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-xs font-medium text-neutral-300 mb-2 cursor-pointer"
                  >
                    {labels.email}
                  </label>
                  <input
                    id="contact-email"
                    required
                    type="email"
                    inputMode="email"
                    name="email"
                    autoComplete="email"
                    spellCheck={false}
                    value={formData.email}
                    onChange={handleChange}
                    placeholder={labels.emailPlaceholder}
                    className={`${inputBaseClass} px-4 py-3 ${isRtl ? 'text-right' : 'text-left'}`}
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-phone"
                    className="block text-xs font-medium text-neutral-300 mb-2 cursor-pointer"
                  >
                    {labels.phone}
                  </label>
                  <input
                    id="contact-phone"
                    required
                    type="tel"
                    inputMode="tel"
                    name="phone"
                    autoComplete="tel"
                    spellCheck={false}
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder={labels.phonePlaceholder}
                    className={`${inputBaseClass} px-4 py-3 ${isRtl ? 'text-right' : 'text-left'}`}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="contact-track"
                    className="block text-xs font-medium text-neutral-300 mb-2 cursor-pointer"
                  >
                    {labels.track}
                  </label>
                  <select
                    id="contact-track"
                    name="track"
                    value={selectedTrack}
                    onChange={handleChange}
                    className={`${inputBaseClass} px-4 py-3 cursor-pointer ${
                      isRtl ? 'text-right' : 'text-left'
                    }`}
                  >
                    <option value="education" className="bg-[#0a0a0c] text-[#f5f5f7]">
                      {labels.tracks.education}
                    </option>
                    <option value="vr" className="bg-[#0a0a0c] text-[#f5f5f7]">
                      {labels.tracks.vr}
                    </option>
                    <option value="arcade" className="bg-[#0a0a0c] text-[#f5f5f7]">
                      {labels.tracks.arcade}
                    </option>
                    <option value="desktop" className="bg-[#0a0a0c] text-[#f5f5f7]">
                      {labels.tracks.desktop}
                    </option>
                    <option value="custom" className="bg-[#0a0a0c] text-[#f5f5f7]">
                      {labels.tracks.custom}
                    </option>
                    <option value="architecture" className="bg-[#0a0a0c] text-[#f5f5f7]">
                      {labels.tracks.architecture}
                    </option>
                    <option value="general" className="bg-[#0a0a0c] text-[#f5f5f7]">
                      {labels.tracks.general}
                    </option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-medium text-neutral-300 mb-2 cursor-pointer"
                  >
                    {labels.message}
                  </label>
                  <textarea
                    id="contact-message"
                    required
                    name="message"
                    rows="4"
                    autoComplete="off"
                    value={formData.message}
                    onChange={handleChange}
                    placeholder={labels.messagePlaceholder}
                    className={`${inputBaseClass} p-4 resize-y min-h-[120px] ${
                      isRtl ? 'text-right' : 'text-left'
                    }`}
                  />
                </div>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
                <span className="text-xs text-neutral-500 text-center sm:text-start">
                  {labels.confidential}
                </span>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={`w-full sm:w-auto min-h-[44px] px-7 py-2.5 rounded-full font-medium text-sm inline-flex items-center justify-center gap-1.5 cursor-pointer accent-focus accent-pill-btn ${
                    isSubmitting ? 'opacity-75 cursor-not-allowed' : ''
                  }`}
                >
                  <span>{isSubmitting ? labels.submitting : labels.submit}</span>
                  <ChevronIcon className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  )
}
