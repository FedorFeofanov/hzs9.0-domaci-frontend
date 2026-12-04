import { useEffect, useRef } from 'react'
import { useGetAdminCardQr } from '../../api/generated'
import { PageMessage } from '../PageMessage'

export function CardQr({ cardId }: { cardId: string }) {
  const qr = useGetAdminCardQr(cardId)
  const image = useRef<HTMLImageElement>(null)
  const download = useRef<HTMLAnchorElement>(null)

  useEffect(() => {
    if (!qr.data || !image.current || !download.current) return
    const url = URL.createObjectURL(qr.data)
    image.current.src = url
    download.current.href = url
    return () => URL.revokeObjectURL(url)
  }, [qr.data])

  if (qr.isError) {
    return <PageMessage onRetry={() => void qr.refetch()}>We couldn’t load the QR code.</PageMessage>
  }
  if (!qr.data) return <PageMessage>Loading QR code…</PageMessage>

  return (
    <div className="admin-qr">
      <img ref={image} alt="QR code for the public question card" width={160} height={160} />
      <a ref={download} className="action action-outline" download={'question-' + cardId + '.png'}>Download PNG</a>
    </div>
  )
}
