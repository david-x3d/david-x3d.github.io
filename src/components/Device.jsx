// Phone, tablet and watch bodies. The screen fills whatever is put inside.
const BODY = 'bg-[#0c0d0e] shadow-[0_40px_70px_-30px_rgb(0_0_0/0.6),inset_0_0_0_1.5px_rgb(255_255_255/0.16)]'

export function DeviceFrame({ frame = 'phone', className = '', children }) {
  if (frame === 'tablet')
    return (
      <div className={`@container relative ${className}`}>
        <div className={`rounded-[4.4cqw] p-[2.3cqw] ${BODY}`}>
          <div className="@container relative aspect-[1600/1078] overflow-hidden rounded-[2.4cqw] bg-black">{children}</div>
        </div>
      </div>
    )
  if (frame === 'watch')
    return (
      <div className={`relative ${className}`}>
        <span className={`absolute top-1/2 -right-2.5 h-12 w-4 -translate-y-1/2 rounded-r-lg ${BODY}`} />
        <div className={`relative aspect-square rounded-full p-3 ${BODY}`}>
          <div className="relative size-full overflow-hidden rounded-full bg-black">{children}</div>
        </div>
      </div>
    )
  return (
    <div className={`@container relative ${className}`}>
      <div className={`rounded-[14.5cqw] p-[3.4cqw] ${BODY}`}>
        <div className="relative aspect-[9/19.5] overflow-hidden rounded-[11.4cqw] bg-surface-2">{children}</div>
      </div>
    </div>
  )
}
