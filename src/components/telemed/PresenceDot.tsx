interface Props {
  online: boolean
  /** show a soft ping animation when online */
  pulse?: boolean
  size?: 'sm' | 'md'
  className?: string
}

/** Small status dot indicating doctor availability (online / offline). */
export default function PresenceDot({ online, pulse = false, size = 'md', className = '' }: Props) {
  const dim = size === 'sm' ? 'h-2 w-2' : 'h-2.5 w-2.5'
  const color = online ? 'bg-success-500' : 'bg-gray-400'
  return (
    <span className={`relative inline-flex ${dim} ${className}`}>
      {online && pulse && (
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success-400 opacity-75" />
      )}
      <span className={`relative inline-flex rounded-full ${dim} ${color}`} />
    </span>
  )
}
