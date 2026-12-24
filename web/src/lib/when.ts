const ZONE = 'Asia/Ho_Chi_Minh'
const day = new Intl.DateTimeFormat('en-CA', { timeZone: ZONE, year: 'numeric', month: '2-digit', day: '2-digit' })
const time = new Intl.DateTimeFormat('en-GB', { timeZone: ZONE, hour: 'numeric', minute: '2-digit', hourCycle: 'h23' })

export function whenText(iso: string | null, now = new Date()): string {
  if (!iso) return 'chưa vào chơi'
  const at = new Date(iso), d = day.format(at), hm = time.format(at).replace(/^0(\d)/, '$1')
  if (d === day.format(now)) return `hôm nay ${hm}`
  if (d === day.format(new Date(now.getTime() - 86_400_000))) return `hôm qua ${hm}`
  const [y, m, dd] = d.split('-')
  return y === day.format(now).slice(0, 4) ? `${dd}/${m}` : `${dd}/${m}/${y}`
}
