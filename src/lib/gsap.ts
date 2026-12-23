import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(useGSAP, ScrollTrigger)

export const MOTION_QUERY = '(prefers-reduced-motion: no-preference)'

export { ScrollTrigger, gsap, useGSAP }
