'use client'

import { useTranslations } from 'next-intl'
import { useMotionAllowed, setManualMotion } from '@/components/film/useFilm'

/** Global motion preference toggle, placed in the footer next to Cookie settings. */
export default function MotionToggleButton({ className }: { className?: string }) {
  const motion = useMotionAllowed()
  const t = useTranslations('common')
  return (
    <button
      type="button"
      className={className}
      aria-pressed={motion}
      onClick={() => setManualMotion(!motion)}
    >
      {motion ? t('motionOn') : t('motionOff')}
    </button>
  )
}
