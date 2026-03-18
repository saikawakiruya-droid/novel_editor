import type { ImageCategory } from '../../types'
import { getImageData } from '../../lib/imageStorage'

type Props = {
  imageId: string
  dataUrl?: string       // 渡せる場合は使う（追加直後など）
  category: ImageCategory
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const SIZE = {
  sm: { base: 32, landscape: { w: 48, h: 32 }, building: { w: 24, h: 36 } },
  md: { base: 48, landscape: { w: 72, h: 48 }, building: { w: 36, h: 54 } },
  lg: { base: 80, landscape: { w: 120, h: 80 }, building: { w: 60, h: 90 } },
}

// カテゴリ別シェイプ:
//   character  → circle
//   landscape  → wide rectangle (3:2)
//   building   → tall rectangle (2:3)
//   other      → square
export function ImageThumbnail({ imageId, dataUrl, category, size = 'md', className = '' }: Props) {
  const src = dataUrl ?? getImageData(imageId) ?? ''
  const s = SIZE[size]

  const shapeClass = {
    character: 'rounded-full',
    landscape: 'rounded-md',
    building: 'rounded-md',
    other: 'rounded-md',
  }[category]

  const dim = category === 'landscape'
    ? { width: s.landscape.w, height: s.landscape.h }
    : category === 'building'
    ? { width: s.building.w, height: s.building.h }
    : { width: s.base, height: s.base }

  if (!src) {
    return (
      <div
        className={`bg-gray-100 flex items-center justify-center text-gray-300 text-xs ${shapeClass} shrink-0 ${className}`}
        style={dim}
      >
        {category === 'character' ? '👤' : category === 'landscape' ? '🌄' : category === 'building' ? '🏛' : '🖼'}
      </div>
    )
  }

  return (
    <img
      src={src}
      alt=""
      className={`object-cover shrink-0 ${shapeClass} ${className}`}
      style={dim}
    />
  )
}
