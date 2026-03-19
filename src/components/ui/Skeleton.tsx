import s from './Skeleton.module.css'

interface SkeletonProps {
  width?:  string | number
  height?: string | number
  radius?: string | number
  className?: string
}

export function Skeleton({ width = '100%', height = 16, radius = 6, className }: SkeletonProps) {
  return (
    <div
      className={`${s.skeleton} ${className ?? ''}`}
      style={{
        width,
        height,
        borderRadius: radius,
      }}
    />
  )
}

/** Pre-built block card skeleton */
export function BlockCardSkeleton() {
  return (
    <div className={s.cardSkeleton}>
      <div className={s.cardSkeletonHeader}>
        <div className={s.cardSkeletonLeft}>
          <Skeleton width={70} height={16} radius={99} />
          <Skeleton width="80%" height={18} radius={6} />
          <Skeleton width={120} height={12} radius={4} />
        </div>
        <Skeleton width={28} height={28} radius={99} />
      </div>
    </div>
  )
}
