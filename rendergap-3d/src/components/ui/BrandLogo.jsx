import React, { useState } from 'react'
import { Layers } from 'lucide-react'

/**
 * Shared brand logo container displaying /logo.png with a clean icon fallback.
 */
export default function BrandLogo({
  accentClass = 'text-sky-400',
  boxClass = 'border-white/15',
  size = 'md',
}) {
  const [imgError, setImgError] = useState(false)

  const dimensions = size === 'lg' ? 'w-11 h-11' : 'w-9 h-9 sm:w-10 sm:h-10'
  const iconDimensions = size === 'lg' ? 'w-5 h-5' : 'w-4 h-4 sm:w-5 sm:h-5'

  return (
    <div
      className={`relative ${dimensions} rounded-xl bg-[#0a0f1d] border ${boxClass} flex items-center justify-center overflow-hidden shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition-colors duration-200 shrink-0`}
    >
      <img
        src="/logo.png"
        alt="RenderGap"
        width={44}
        height={44}
        onError={() => setImgError(true)}
        className={`w-full h-full object-contain p-1 ${imgError ? 'hidden' : 'block'}`}
      />
      {imgError && (
        <Layers className={`${iconDimensions} ${accentClass}`} aria-hidden="true" />
      )}
    </div>
  )
}
