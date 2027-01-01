import type { AnchorHTMLAttributes, ReactNode } from 'react'
import { getContactAttribution, getWhatsAppUrl } from '../data/contact'

import { recordWhatsAppClick } from '../lib/siteAnalytics'

type WhatsAppLinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href' | 'target' | 'rel'> & {
  message: string
  page: string
  cta: string
  children: ReactNode
}

export default function WhatsAppLink({ message, page, cta, children, onClick, onAuxClick, ...props }: WhatsAppLinkProps) {
  const attribution = getContactAttribution({ page, cta })

  return (
    <a
      {...props}
      onClick={event => {
        onClick?.(event)
        if (!event.defaultPrevented) recordWhatsAppClick(attribution.page, attribution.cta)
      }}
      onAuxClick={event => {
        onAuxClick?.(event)
        if (!event.defaultPrevented && event.button === 1) recordWhatsAppClick(attribution.page, attribution.cta)
      }}
      href={getWhatsAppUrl(message, attribution)}
      target="_blank"
      rel="noopener noreferrer"
      data-contact-page={attribution.page}
      data-contact-cta={attribution.cta}
    >
      {children}
    </a>
  )
}
