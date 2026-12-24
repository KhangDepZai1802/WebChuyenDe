/** Màn báo lỗi. Chỉ dùng ảnh tĩnh, vì có thể chính phần 3D hay mạng đang hỏng. */
export function Oops({ onRetry }: { onRetry(): void }) {
  return (
    <main style={{ minHeight: '100svh', display: 'grid', placeContent: 'center', justifyItems: 'center', gap: 14, padding: 20, textAlign: 'center' }}>
      <p className="bubble">Ôi! Mình bị vấp một chút. Em bấm Thử lại giúp mình nhé!</p>
      {/* eslint-disable-next-line @next/next/no-img-element -- ảnh tĩnh nhỏ */}
      <img src="/images/ti-nghe.webp" alt="" width={200} height={200} />
      <button className="btn main" onClick={onRetry}>Thử lại</button>
    </main>
  )
}
