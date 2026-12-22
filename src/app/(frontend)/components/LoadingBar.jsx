'use client'

import { useEffect, useState } from 'react'

export default function LoadingBar() {
  const [isVisible, setIsVisible] = useState(false)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    if (isVisible) {
      const timer = setInterval(() => {
        setProgress(prev => {
          if (prev >= 100) {
            clearInterval(timer)
            return 100
          }
          return prev + 5
        })
      }, 100)

      return () => clearInterval(timer)
    }
  }, [isVisible])

  return (
    <div className="fixed top-0 left-0 w-full h-1 bg-gray-700">
      <div 
        className="h-full bg-blue-500 transition-all duration-500 ease-in-out"
        style={{ width: `${progress}%` }}
      />
    </div>
  )
}
