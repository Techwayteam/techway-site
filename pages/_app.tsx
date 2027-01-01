import type { AppProps } from 'next/app'
import '../styles/globals.css'
import AnalyticsConsent from '../components/AnalyticsConsent'
import WhatsAppButton from '../components/WhatsAppButton'

export default function App({ Component, pageProps }: AppProps): JSX.Element {
  return (
    <AnalyticsConsent>
      <Component {...pageProps} />
      <WhatsAppButton />
    </AnalyticsConsent>
  )
}
