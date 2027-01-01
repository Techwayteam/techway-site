import Link from 'next/link'
import { useRouter } from 'next/router'
import { createContext, ReactNode, useContext, useEffect, useState } from 'react'
import { analyticsMode, CONSENT_KEY, storedConsent, storeConsent, recordPageView, stopAnalytics } from '../lib/siteAnalytics'

type Choice = 'accepted' | 'rejected' | null
const PreferencesContext = createContext<null | (() => void)>(null)

export function AnalyticsPreferencesButton({className}: {className?: string}) {
  const show = useContext(PreferencesContext)
  if (!show) return null
  return <button type="button" className={className} onClick={show} data-testid="analytics-preferences">Preferências de cookies</button>
}

export default function AnalyticsConsent({children}: {children: ReactNode}) {
  const router = useRouter()
  const [available, setAvailable] = useState(false)
  const [choice, setChoice] = useState<Choice>(null)
  const [open, setOpen] = useState(false)
  useEffect(() => {
    if (analyticsMode() === 'off') return
    const saved = storedConsent()
    setAvailable(true)
    setChoice(saved)
    setOpen(saved === null)
    const sync = (event: StorageEvent) => {
      if (event.key !== CONSENT_KEY && event.key !== null) return
      const updated = storedConsent()
      if (updated !== 'accepted' && stopAnalytics()) {
        window.location.reload()
        return
      }
      setChoice(updated)
      setOpen(updated === null)
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])
  useEffect(() => {
    if (available && choice === 'accepted' && router.isReady) recordPageView(router.asPath)
  }, [available, choice, router.isReady, router.asPath])
  const choose = (value: Exclude<Choice, null>) => {
    storeConsent(value)
    setChoice(value)
    setOpen(false)
    if (value === 'rejected' && stopAnalytics()) window.location.reload()
  }
  return (
    <PreferencesContext.Provider value={available ? () => setOpen(true) : null}>
      {children}
      {available && open && (
        <section className="tw-consent" aria-label="Preferências de medição de audiência" data-testid="analytics-consent">
          <h2>Cookies de análise</h2>
          <p>Com sua permissão, usamos o Google Analytics para entender visitas, páginas e cliques no WhatsApp. Você pode recusar ou mudar sua escolha a qualquer momento.</p>
          <Link href="/privacidade" className="tw-consent-policy">Política de privacidade</Link>
          <div className="tw-consent-actions">
            <button type="button" onClick={() => choose('rejected')} data-testid="analytics-reject">Recusar</button>
            <button type="button" onClick={() => choose('accepted')} data-testid="analytics-accept">Aceitar</button>
          </div>
          {choice !== null && <button type="button" onClick={() => setOpen(false)} className="tw-consent-dismiss">Manter minha escolha</button>}
        </section>
      )}
    </PreferencesContext.Provider>
  )
}
