// Release gate: activate only after the GA4 web stream's enhanced measurement is OFF.
// This prevents automatic collection of full WhatsApp URLs and duplicate SPA views.
// Gate verified in OpenSEO on 2027-01-01: streamEnabled=false. See T007.
export const SITE_ANALYTICS_ENABLED = true
export const GA4_MEASUREMENT_ID = 'G-D8F9XL2VK2'
