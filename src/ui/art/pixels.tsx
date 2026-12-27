import { useMemo, useState, type PointerEvent } from 'react'
import './sprites.css'

export type Palette = Record<string, string>
export type Layer = [left: number, top: number, pixels: string]
export type SpritePart = { className?: string; layers: Layer[] }

type SpriteProps = {
  className?: string
  size: number
  colors: Palette
  parts: SpritePart[]
  motion: 'hero' | 'pet' | 'boss' | 'fire'
}

export const common = {
  '#': '#201a36',
  W: '#fffcdf',
  Y: '#ffe685',
  G: '#ffb733',
  g: '#bc6028',
  R: '#ff6041',
  r: '#c52e39',
  B: '#9a5735',
  b: '#593040',
  I: '#daeaff',
  i: '#7783ae',
  d: '#404462',
}

export function tint(hex: string, toward: string, ratio: number) {
  const start = Number.parseInt(hex.slice(1), 16)
  const end = Number.parseInt(toward.slice(1), 16)
  return '#' + [16, 8, 0].map(shift => {
    const a = (start >> shift) & 255
    const b = (end >> shift) & 255
    return Math.round(a + (b - a) * ratio).toString(16).padStart(2, '0')
  }).join('')
}

// Flatten only layers that move together, keeping the joints independent.
function spritePaths(size: number, layers: Layer[]) {
  const pixels = Array.from({ length: size }, () => Array<string>(size).fill('.'))
  for (const [left, top, art] of layers) {
    const rows = art.trim().split('\n')
    rows.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        if (row[x] !== '.') pixels[top + y][left + x] = row[x]
      }
    })
  }

  const paths: Record<string, string> = {}
  pixels.forEach((row, y) => {
    for (let start = 0; start < size;) {
      const color = row[start]
      let end = start + 1
      while (end < size && row[end] === color) end++
      if (color !== '.') {
        const width = end - start
        paths[color] = (paths[color] ?? '') + `M${start} ${y}h${width}v1h-${width}Z`
      }
      start = end
    }
  })
  return Object.entries(paths)
}

export function Sprite({ size, className, colors, parts, motion }: SpriteProps) {
  const artwork = useMemo(() => parts.map(part => ({
    className: part.className,
    paths: spritePaths(size, part.layers),
  })), [size, parts])
  const [reacting, setReacting] = useState(false)
  function react(event: PointerEvent<SVGSVGElement>) {
    if (motion !== 'fire' && event.currentTarget.closest('[data-motion="on"]')) setReacting(true)
  }

  return (
    <svg
      className={`lq-sprite ${className ?? ''}`}
      onPointerEnter={react}
      onPointerDown={react}
      viewBox={`0 0 ${size} ${size}`}
      aria-hidden="true"
      focusable="false"
      shapeRendering="crispEdges"
    >
      <g className={`lq-sprite-${motion}`} data-reacting={reacting}
        onAnimationEnd={event => {
          if (event.target === event.currentTarget) setReacting(false)
        }}>
        {artwork.map(({ className, paths }, index) => (
          <g className={className} key={className ?? index}>
            {paths.map(([key, path]) => <path key={key} fill={colors[key]} d={path} />)}
          </g>
        ))}
      </g>
    </svg>
  )
}
