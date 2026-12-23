'use client'

import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'
import NProgress from 'nprogress'

NProgress.configure({ showSpinner: false, trickleSpeed: 120, minimum: 0.15 })

export default function RouteProgress() {
  const pathname = usePathname()
  const fallbackTimerRef = useRef(null)

  // Finish progress bar whenever route actually changes
  useEffect(() => {
    NProgress.done()
    if (fallbackTimerRef.current) {
      clearTimeout(fallbackTimerRef.current)
      fallbackTimerRef.current = null
    }
  }, [pathname])

  // Start progress bar immediately when user clicks any internal link
  useEffect(() => {
    const handleClick = (e) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
        return
      }
      const anchor = e.target?.closest?.('a')
      if (!anchor) return

      const href = anchor.getAttribute('href')
      if (!href || href.startsWith('#') || href.startsWith('http') || href.startsWith('mailto:') || href.startsWith('tel:')) {
        return
      }
      if (anchor.getAttribute('target') === '_blank' || anchor.hasAttribute('download')) {
        return
      }

      const targetPath = href.split('?')[0].split('#')[0]
      if (targetPath && targetPath !== window.location.pathname) {
        NProgress.start()
        if (fallbackTimerRef.current) clearTimeout(fallbackTimerRef.current)
        fallbackTimerRef.current = setTimeout(() => NProgress.done(), 8000)
      }
    }

    document.addEventListener('click', handleClick, true)
    return () => {
      document.removeEventListener('click', handleClick, true)
      if (fallbackTimerRef.current) clearTimeout(fallbackTimerRef.current)
      NProgress.done()
    }
  }, [])

  return null
}
