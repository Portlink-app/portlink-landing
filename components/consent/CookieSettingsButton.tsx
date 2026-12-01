'use client'

/** Reopens the consent card from any page. Lives in the footer so the choice is one click away. */
import { useTranslations } from 'next-intl'
import { requestOpen } from '@/lib/consent'

export default function CookieSettingsButton({ className }: { className?: string }) {
  const t = useTranslations('common')
  return (
    <button type="button" className={className} onClick={requestOpen}>
      {t('cookieSettings')}
    </button>
  )
}
