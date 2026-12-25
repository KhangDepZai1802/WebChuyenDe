import { useEffect } from 'react'
import { setSong } from './sound'

/** Trang này có nhạc nền; rời trang thì nhạc dừng. */
export function useSong(src: string | null) {
  useEffect(() => {
    setSong(src)
    return () => setSong(null)
  }, [src])
}
