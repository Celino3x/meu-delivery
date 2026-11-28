'use client'
import { useState, useEffect } from 'react'

export default function Carousel({ banners }: { banners: any[] }) {
  const [current, setCurrent] = useState(0)

  useEffect(() => {
    if (banners.length <= 1) return
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % banners.length)
    }, 5000)
    return () => clearInterval(timer)
  }, [banners.length])

  if (banners.length === 0) return null

  return (
    <div className="relative w-full h-[400px] md:h-[500px] rounded-[32px] overflow-hidden shadow-xl border border-[#1C1917]/10">
      {banners.map((b, index) => (
        <div 
          key={b.id} 
          className={`absolute inset-0 transition-opacity duration-1000 ${index === current ? 'opacity-100 z-10' : 'opacity-0 z-0'}`}
        >
          <img src={b.imageUrl} alt={b.title || 'Banner'} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
          
          <div className="absolute bottom-10 left-6 md:left-12 text-white max-w-xl">
            {b.title && <h2 className="font-serif text-3xl md:text-5xl font-bold mb-2">{b.title}</h2>}
            {b.subtitle && <p className="text-base md:text-lg text-white/80 mb-6">{b.subtitle}</p>}
            
            {b.link && (
              <a 
                href={b.link} 
                className="inline-block bg-white text-black px-6 py-3 rounded-xl font-bold text-sm shadow-lg hover:bg-gray-100 transition-colors"
              >
                Saiba mais
              </a>
            )}
          </div>
        </div>
      ))}
      
      {banners.length > 1 && (
        <div className="absolute bottom-4 right-6 flex gap-2 z-20">
          {banners.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              className={`w-2 h-2 rounded-full transition-all ${i === current ? 'bg-white w-6' : 'bg-white/50'}`}
            />
          ))}
        </div>
      )}
    </div>
  )
}