import { useState } from 'react'
import { Lightbox, type LightboxPhoto } from './Lightbox'

// Figma's Lightbox: a 1024 by 640 screen with twelve photos, the third one
// showing. The photos are flat grey 3:2 plates, as in Figma, so the test
// compares the frame around them and not a picture.
const plate = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="1500" height="1000"><rect width="1500" height="1000" fill="#3a3a3a"/></svg>')
const plates: LightboxPhoto[] = Array.from({ length: 12 }, (_, i) => ({
  src: plate,
  alt: `Sample photo ${i + 1}`,
  caption: i === 2 ? 'The garden from the terrace, looking south.' : undefined,
}))
export const fixtures = [{
  node: '1017:3',
  name: 'lightbox',
  element: <div style={{ width: 1024, height: 640 }}><Lightbox preview label="Photos of the farmhouse" photos={plates} index={2} /></div>,
}]

/** What a caller writes. Shown on the component's page. */
export const usage = `import { Lightbox } from './rost/lightbox/Lightbox'

<Lightbox
  open={shown !== null}
  index={shown ?? 0}
  onClose={() => setShown(null)}
  label="Photos of the farmhouse"
  photos={[
    { src: '/photos/1.jpg', alt: 'The house from the lane' },
    { src: '/photos/2.jpg', alt: 'Kitchen, looking towards the garden', caption: 'The stove still works.' },
    …
  ]}
/>`

// Made-up landscapes for the page: a sky, two hills, no people.
const scene = (sky: string, far: string, near: string, w = 1500, h = 1000) => 'data:image/svg+xml,' + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 1500 1000" preserveAspectRatio="xMidYMid slice"><rect width="1500" height="1000" fill="${sky}"/><path d="M0 620 Q 400 420 800 600 T 1500 520 V1000 H0Z" fill="${far}"/><path d="M0 800 Q 500 640 1000 780 T 1500 740 V1000 H0Z" fill="${near}"/></svg>`)
const photos: LightboxPhoto[] = [
  { src: scene('#9cc7d9', '#5d8a5a', '#3c6b3a'), alt: 'Hills under a clear sky', caption: 'From the top of the orchard.' },
  { src: scene('#e8c39e', '#a3764f', '#6b4a2f', 1000, 1500), alt: 'Brown hills at dusk, upright' },
  { src: scene('#c9d6df', '#7d8f9a', '#4f5e66'), alt: 'Grey hills in mist' },
  { src: scene('#f2d7a6', '#88a05a', '#58703a'), alt: 'Green hills in the evening', caption: 'The view south, towards the mountains.' },
  { src: scene('#b7c4e8', '#6a74a8', '#454c7a'), alt: 'Blue hills before rain' },
]

/** What the component's card on rost.build shows. */
export const preview = (
  <div style={{ width: 280, height: 175, pointerEvents: 'none', borderRadius: 'var(--spacing-radius-small)', overflow: 'hidden' }}>
    <span style={{ display: 'block', width: 560, height: 350, transform: 'scale(.5)', transformOrigin: 'top left' }}>
      <Lightbox preview label="Photos" photos={photos} index={3} />
    </span>
  </div>
)

/** A working example, for trying it on rost.build. */
export function Demo() {
  const [shown, setShown] = useState<number | null>(null)
  return <>
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--spacing-gap-small)' }}>
      {photos.map((p, i) => (
        <button key={i} type="button" onClick={() => setShown(i)} aria-label={`Open ${p.alt}`} style={{ padding: 0, border: 'none', borderRadius: 'var(--spacing-radius-xsmall)', overflow: 'hidden', cursor: 'pointer', width: 96, height: 64 }}>
          <img src={p.src} alt="" style={{ display: 'block', width: '100%', height: '100%', objectFit: 'cover' }} />
        </button>
      ))}
    </div>
    <Lightbox open={shown !== null} index={shown ?? 0} onClose={() => setShown(null)} label="Photos of the hills" photos={photos} />
  </>
}
