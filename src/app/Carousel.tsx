'use client'
import { useState, useEffect } from 'react'
import { ExternalLink, Link as LinkIcon, Share2 } from 'lucide-react'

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
    <div className="relative w-full h-[400px] md:h-[600px] rounded-[32px] overflow-hidden shadow-2xl border border-[#1C1917]/10">
      {banners.map((b, index) => (
        <div 
          key={b.id} 
          className={`absolute inset-0 transition-opacity duration-1000 ${index === current ? 'opacity-100 z-10' : 'opacity-0 z-0'}`}
        >
          <img src={b.imageUrl} alt={b.title || 'Banner'} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
          
          <div className="absolute bottom-12 left-6 md:left-12 text-white max-w-2xl">
            {b.title && <h2 className="font-serif text-4xl md:text-6xl font-bold mb-4">{b.title}</h2>}
            {b.subtitle && <p className="text-lg md:text-xl text-white/90 mb-8">{b.subtitle}</p>}
            
            <div className="flex flex-wrap items-center gap-4">
              {b.offerLink && (
                <a 
                  href={b.offerLink} 
                  className="inline-flex items-center gap-2 bg-white text-black px-8 py-4 rounded-xl font-bold text-lg shadow-xl hover:bg-gray-100 transition-colors"
                >
                  Ver Ofertas <ExternalLink size={20} />
                </a>
              )}
              
              {b.instagram && (
                <a href={b.instagram} target="_blank" className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center hover:bg-white/40 transition-colors" title="Instagram">
                  <LinkIcon size={24} />
                </a>
              )}
              
              {b.facebook && (
                <a href={b.facebook} target="_blank" className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center hover:bg-white/40 transition-colors" title="Facebook">
                  <Share2 size={24} />
                </a>
              )}
            </div>
          </div>
        </div>
      ))}
      
      {banners.length > 1 && (
        <div className="absolute bottom-6 right-8 flex gap-2 z-20">
          {banners.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              className={`h-2 rounded-full transition-all ${i === current ? 'bg-white w-8' : 'bg-white/50 w-2'}`}
            />
          ))}
        </div>
      )}
    </div>
  )
}