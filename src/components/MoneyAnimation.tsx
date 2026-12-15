import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'

interface MoneyAnimationProps {
  type: 'income' | 'expense'
  amount: number
  onComplete?: () => void
}

export function MoneyAnimation({ type, amount, onComplete }: MoneyAnimationProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [particles, setParticles] = useState<Array<{ id: string; x: number; y: number; rotation: number; scale: number; delay: number }>>([])

  useEffect(() => {
    if (!containerRef.current) return

    const container = containerRef.current
    const particleCount = type === 'income' ? 30 : 20
    const newParticles = []

    for (let i = 0; i < particleCount; i++) {
      newParticles.push({
        id: `particle-${i}-${Date.now()}`,
        x: Math.random() * 100,
        y: -10 - Math.random() * 20,
        rotation: (Math.random() - 0.5) * 360,
        scale: 0.5 + Math.random() * 1.5,
        delay: Math.random() * 0.5,
      })
    }

    setParticles(newParticles)

    // 3D Coin animation with Three.js
    const canvas = document.createElement('canvas')
    canvas.style.position = 'absolute'
    canvas.style.top = '0'
    canvas.style.left = '0'
    canvas.style.width = '100%'
    canvas.style.height = '100%'
    canvas.style.pointerEvents = 'none'
    canvas.style.zIndex = '10'
    container.appendChild(canvas)

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true })
    renderer.setSize(container.offsetWidth, container.offsetHeight)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(50, container.offsetWidth / container.offsetHeight, 0.1, 1000)
    camera.position.z = 5

    // Create coin geometry
    const coinGeometry = new THREE.CylinderGeometry(1, 1, 0.1, 32)
    const coinMaterial = new THREE.MeshPhysicalMaterial({
      color: type === 'income' ? 0x22c55e : 0xef4444,
      metalness: 0.8,
      roughness: 0.2,
      clearcoat: 1,
      clearcoatRoughness: 0.1,
      side: THREE.DoubleSide,
    })

    const coin = new THREE.Mesh(coinGeometry, coinMaterial)
    scene.add(coin)

    // Add gold rim
    const rimGeometry = new THREE.TorusGeometry(1.02, 0.04, 8, 32)
    const rimMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xf5c542,
      metalness: 1,
      roughness: 0.1,
    })
    const rim = new THREE.Mesh(rimGeometry, rimMaterial)
    rim.rotation.x = Math.PI / 2
    coin.add(rim)

    // Particles around coin
    const particleGeometry = new THREE.SphereGeometry(0.05, 8, 8)
    const particleMaterial = new THREE.MeshBasicMaterial({
      color: type === 'income' ? 0x4ade80 : 0xf87171,
      transparent: true,
      opacity: 0.8,
    })

    const particleMeshes: THREE.Mesh[] = []
    for (let i = 0; i < 50; i++) {
      const p = new THREE.Mesh(particleGeometry, particleMaterial.clone())
      p.position.set(
        (Math.random() - 0.5) * 4,
        (Math.random() - 0.5) * 4,
        (Math.random() - 0.5) * 4
      )
      p.scale.setScalar(0.5 + Math.random() * 1.5)
      scene.add(p)
      particleMeshes.push(p)
    }

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5)
    scene.add(ambientLight)

    const pointLight = new THREE.PointLight(
      type === 'income' ? 0x22c55e : 0xef4444,
      2,
      10
    )
    pointLight.position.set(0, 3, 5)
    scene.add(pointLight)

    const goldLight = new THREE.PointLight(0xf5c542, 1.5, 10)
    goldLight.position.set(3, 0, 3)
    scene.add(goldLight)

    let animationId: number
    let startTime = performance.now()
    const duration = 2500 // ms

    const animate = (time: number) => {
      const elapsed = (time - startTime) / duration
      const progress = Math.min(elapsed, 1)

      // Coin animation
      if (progress < 0.5) {
        // Spin and grow
        coin.rotation.y += 0.05
        coin.rotation.x = Math.sin(time * 0.003) * 0.3
        coin.scale.setScalar(0.5 + progress * 2)
      } else {
        // Float up and fade
        coin.position.y = (progress - 0.5) * 6
        coin.rotation.y += 0.03
        const opacity = 1 - (progress - 0.5) * 2
        if (coin.material instanceof THREE.Material) {
          coin.material.opacity = opacity
          coin.material.transparent = true
        }
        if (rim.material instanceof THREE.Material) {
          rim.material.opacity = opacity
          rim.material.transparent = true
        }
      }

      // Particle explosion
      particleMeshes.forEach((p, i) => {
        if (progress > 0.3) {
          const pProgress = (progress - 0.3) / 0.7
          const angle = (i / particleMeshes.length) * Math.PI * 2
          const radius = 1 + pProgress * 4
          p.position.x = Math.cos(angle + time * 0.001) * radius
          p.position.y = Math.sin(angle + time * 0.001) * radius - pProgress * 3
          p.position.z = (Math.random() - 0.5) * 2
          if (p.material instanceof THREE.Material) {
            p.material.opacity = 0.8 * (1 - pProgress)
            p.material.transparent = true
          }
          p.scale.setScalar((0.5 + Math.random() * 0.5) * (1 - pProgress))
        } else {
          p.position.y += 0.01
          p.rotation.y += 0.02
        }
      })

      renderer.render(scene, camera)

      if (progress < 1) {
        animationId = requestAnimationFrame(animate)
      } else {
        cleanup()
      }
    }

    const cleanup = () => {
      cancelAnimationFrame(animationId)
      renderer.dispose()
      coinGeometry.dispose()
      coinMaterial.dispose()
      rimGeometry.dispose()
      rimMaterial.dispose()
      particleGeometry.dispose()
      particleMaterial.dispose()
      if (canvas.parentNode) {
        canvas.parentNode.removeChild(canvas)
      }
      onComplete?.()
    }

    animationId = requestAnimationFrame(animate)

    // Handle resize
    const handleResize = () => {
      camera.aspect = container.offsetWidth / container.offsetHeight
      camera.updateProjectionMatrix()
      renderer.setSize(container.offsetWidth, container.offsetHeight)
    }
    window.addEventListener('resize', handleResize)

    return () => {
      cancelAnimationFrame(animationId)
      window.removeEventListener('resize', handleResize)
      cleanup()
    }
  }, [type, amount, onComplete])

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 pointer-events-none z-50"
      aria-hidden="true"
    >
      {/* CSS Fallback particles */}
      <div className="absolute inset-0 overflow-hidden">
        {particles.map((p) => (
          <div
            key={p.id}
            className={`absolute text-3xl font-bold select-none ${
              type === 'income' ? 'text-green-400' : 'text-red-400'
            }`}
            style={{
              left: `${p.x}%`,
              top: `${p.y}%`,
              transform: `rotate(${p.rotation}deg) scale(${p.scale})`,
              animation: `${type === 'income' ? 'moneyFall' : 'expenseFall'} 2s ease-out ${p.delay}s forwards`,
              textShadow: type === 'income'
                ? '0 0 20px rgba(34, 197, 94, 0.8), 0 0 40px rgba(34, 197, 94, 0.4)'
                : '0 0 20px rgba(239, 68, 68, 0.8), 0 0 40px rgba(239, 68, 68, 0.4)',
            }}
          >
            {type === 'income' ? '💰' : '💸'}
          </div>
        ))}
        {/* Amount display */}
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-5xl font-black select-none animate-counterPulse"
          style={{
            color: type === 'income' ? '#22c55e' : '#ef4444',
            textShadow: type === 'income'
              ? '0 0 30px rgba(34, 197, 94, 0.8), 0 0 60px rgba(34, 197, 94, 0.4)'
              : '0 0 30px rgba(239, 68, 68, 0.8), 0 0 60px rgba(239, 68, 68, 0.4)',
            filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.3))',
          }}
        >
          {type === 'income' ? '+' : '-'}{amount.toLocaleString('ar-EG')} ج.م
        </div>
      </div>
    </div>
  )
}

// Global money rain effect for dashboard
export function MoneyRain({ trigger, type = 'income' }: { trigger: boolean; type?: 'income' | 'expense' }) {
  const [particles, setParticles] = useState<Array<{ id: string; x: number; symbol: string; delay: number; duration: number; size: number }>>([])

  useEffect(() => {
    if (!trigger) return

    const count = 50
    const newParticles = []
    for (let i = 0; i < count; i++) {
      newParticles.push({
        id: `rain-${i}-${Date.now()}`,
        x: Math.random() * 100,
        symbol: type === 'income' ? '💰' : '💸',
        delay: Math.random() * 1.5,
        duration: 2 + Math.random() * 2,
        size: 1 + Math.random() * 1.5,
      })
    }
    setParticles(newParticles)

    const timer = setTimeout(() => setParticles([]), 4000)
    return () => clearTimeout(timer)
  }, [trigger, type])

  if (!trigger) return null

  return (
    <div className="fixed inset-0 pointer-events-none z-40 overflow-hidden" aria-hidden="true">
      {particles.map((p) => (
        <div
          key={p.id}
          className="absolute text-2xl font-bold select-none"
          style={{
            left: `${p.x}%`,
            top: '-5%',
            fontSize: `${p.size}rem`,
            animation: `moneyFall ${p.duration}s ease-out ${p.delay}s forwards`,
            filter: type === 'income'
              ? 'drop-shadow(0 0 10px rgba(34, 197, 94, 0.6))'
              : 'drop-shadow(0 0 10px rgba(239, 68, 68, 0.6))',
          }}
        >
          {p.symbol}
        </div>
      ))}
    </div>
  )
}