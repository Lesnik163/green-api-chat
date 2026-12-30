const timeFormatter = new Intl.DateTimeFormat('ru-RU', {
  hour: '2-digit',
  minute: '2-digit',
})

export function formatTime(date = new Date()) {
  return timeFormatter.format(date)
}

export function formatTimestamp(timestamp) {
  const date = new Date(Number(timestamp) * 1000)
  return timestamp == null || !Number.isFinite(date.getTime()) ? formatTime() : formatTime(date)
}

export function getInitials(title) {
  if (title.startsWith('@')) {
    const letters = title.replace(/[^a-zA-Zа-яА-ЯёЁ]/g, '')
    return (letters.slice(0, 2) || title.slice(1, 3)).toUpperCase()
  }

  return title.replace(/\D/g, '').slice(-2) || title.slice(0, 2).toUpperCase()
}

export function normalizePhone(phone) {
  const value = phone.trim()
  if (!/^\+?[\d\s().-]+$/.test(value)) return ''

  let digits = value.replace(/\D/g, '')
  if (!value.startsWith('+')) {
    if (digits.startsWith('00')) digits = digits.slice(2)
    else if (digits.length === 11 && digits.startsWith('8')) digits = `7${digits.slice(1)}`
    else if (digits.length === 10) digits = `7${digits}`
  }

  return /^[1-9]\d{6,14}$/.test(digits) ? digits : ''
}
