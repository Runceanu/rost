import { useEffect, useRef, useState, type HTMLAttributes, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import { IconButton } from '../icon-button/IconButton'
import { Icon } from '../icon/Icon'
import './lightbox.css'

export interface LightboxPhoto {
  readonly src: string
  /** What's in the photo. */
  readonly alt: string
  /** What the photo can't say. Leave it out when it would repeat the alt. */
  readonly caption?: ReactNode
  /** A smaller file for the strip. `src` by default. */
  readonly thumb?: string
}

export interface LightboxProps extends Omit<HTMLAttributes<HTMLDialogElement>, 'children'> {
  /** Shows it over everything. */
  readonly open?: boolean
  readonly photos: readonly LightboxPhoto[]
  /** The photo it opens on, from 0. */
  readonly index?: number
  /** What the photos are of. Its accessible name. */
  readonly label: string
  readonly onIndexChange?: (index: number) => void
  /** Called when it closes, by Escape, Close or otherwise. */
  readonly onClose?: () => void
  /** Draws it in place, filling its parent, without the modal. For previews. */
  readonly preview?: boolean
}

const b = 'rost-lightbox'
// How far a finger has to travel sideways before a swipe counts.
const SWIPE = 40

/**
 * Photos full screen, one at a time. The browser's `<dialog>`, opened with
 * `showModal()`, so the page behind is out of reach and focus goes back to
 * what opened it when it closes. Built from contracts/lightbox.contract.yaml.
 */
export function Lightbox({ open = false, photos, index = 0, label, onIndexChange, onClose, preview = false, className, onKeyDown, ...rest }: LightboxProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const strip = useRef<HTMLDivElement>(null)
  const swipe = useRef<number | null>(null)
  const [current, setCurrent] = useState(index)
  const count = photos.length
  const at = count ? ((current % count) + count) % count : 0
  const photo = photos[at]

  useEffect(() => { setCurrent(index) }, [index, open])
  useEffect(() => {
    const d = ref.current
    if (!d || preview) return
    // showModal() puts focus on the first thing inside, which is Close.
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open, preview])
  // Keep the current thumb in view when the strip scrolls.
  useEffect(() => {
    const s = strip.current
    const t = s?.children[at] as HTMLElement | undefined
    if (!s || !t) return
    const left = t.offsetLeft - s.offsetLeft
    if (left < s.scrollLeft || left + t.offsetWidth > s.scrollLeft + s.clientWidth) s.scrollTo({ left: left - (s.clientWidth - t.offsetWidth) / 2 })
  }, [at])

  const go = (i: number) => {
    if (!count) return
    const n = ((i % count) + count) % count
    setCurrent(n)
    onIndexChange?.(n)
  }
  const keys = (e: KeyboardEvent<HTMLDialogElement>) => {
    onKeyDown?.(e)
    if (e.defaultPrevented) return
    const to = { ArrowLeft: at - 1, ArrowRight: at + 1, Home: 0, End: count - 1 }[e.key]
    if (to === undefined) return
    e.preventDefault()
    go(to)
  }
  const down = (e: PointerEvent) => { if (e.pointerType !== 'mouse') swipe.current = e.clientX }
  const up = (e: PointerEvent) => {
    if (swipe.current === null) return
    const dx = e.clientX - swipe.current
    swipe.current = null
    if (Math.abs(dx) > SWIPE) go(dx < 0 ? at + 1 : at - 1)
  }

  const panel = (
    <div className={`${b}__panel`}>
      <div className={`${b}__top`}>
        <p className={`${b}__counter`} aria-live="polite">{count ? `${at + 1} of ${count}` : ''}</p>
        <IconButton className={`${b}__close`} variant="project" aria-label="Close" icon={<Icon name="clear" size="xsmall" />} onClick={() => (preview ? onClose?.() : ref.current?.close())} />
      </div>
      <div className={`${b}__stage`} onPointerDown={down} onPointerUp={up} onPointerCancel={() => { swipe.current = null }}>
        {photo && <img className={`${b}__picture`} src={photo.src} alt={photo.alt} draggable={false} />}
        {count > 1 && <>
          <span className={`${b}__previous`}><IconButton variant="project" aria-label="Previous photo" onClick={() => go(at - 1)} /></span>
          <span className={`${b}__next`}><IconButton variant="project" aria-label="Next photo" icon={<Icon name="arrow-right" size="xsmall" />} onClick={() => go(at + 1)} /></span>
        </>}
      </div>
      {photo?.caption != null && <p className={`${b}__caption`}>{photo.caption}</p>}
      {count > 1 && (
        <div ref={strip} className={`${b}__strip`}>
          {photos.map((p, i) => (
            <button key={i} type="button" className={`${b}__thumb`} aria-label={`Photo ${i + 1} of ${count}`} aria-current={i === at ? 'true' : undefined} onClick={() => go(i)}>
              <img className={`${b}__thumb-picture`} src={p.thumb ?? p.src} alt="" draggable={false} />
              {i === at && <span className={`${b}__thumb-edge`} />}
            </button>
          ))}
        </div>
      )}
    </div>
  )
  const cls = [b, className].filter(Boolean).join(' ')
  if (preview) return <div className={cls} data-theme="dark" role="dialog" aria-label={label} onKeyDown={keys as never}>{panel}</div>
  return <dialog ref={ref} className={cls} data-theme="dark" aria-label={label} onClose={onClose} onKeyDown={keys} {...rest}>{panel}</dialog>
}
