'use client'

import { MOTION_QUERY, ScrollTrigger, gsap, useGSAP } from '@/lib/gsap'

const ENTER = 'top 88%'

/** Lets anything marked `data-reveal` rise in and anything marked `data-grow` draw itself, once, as it scrolls into view. */
export function ScrollReveals() {
  useGSAP(() => {
    gsap.matchMedia().add(MOTION_QUERY, () => {
      gsap.set('[data-reveal]', { opacity: 0, y: 24 })
      ScrollTrigger.batch('[data-reveal]', {
        start: ENTER,
        once: true,
        onEnter: (items) =>
          gsap.to(items, { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out', stagger: 0.08, clearProps: 'opacity,transform' }),
      })
      gsap.set('[data-grow]', { scaleX: 0, transformOrigin: 'left center' })
      ScrollTrigger.batch('[data-grow]', {
        start: ENTER,
        once: true,
        onEnter: (items) => gsap.to(items, { scaleX: 1, duration: 0.9, ease: 'power3.out', stagger: 0.07, clearProps: 'transform' }),
      })
    })
    // Fonts change line breaks, and with them every trigger position.
    void document.fonts.ready.then(() => ScrollTrigger.refresh())
  })
  return null
}
