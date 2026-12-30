export function formatTime(date = new Date()) {
  return date.toLocaleTimeString('ru-RU', {
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function formatTimestamp(timestamp) {
  if (!timestamp) return formatTime()
  return formatTime(new Date(timestamp * 1000))
}

export function getInitials(title) {
  if (title.startsWith('@')) {
    const letters = title.replace(/[^a-zA-Zа-яА-ЯёЁ]/g, '')
    return (letters.slice(0, 2) || title.slice(1, 3)).toUpperCase()
  }

  return title.replace(/\D/g, '').slice(-2) || title.slice(0, 2).toUpperCase()
}

export function normalizePhone(phone) {
  let digits = phone.replace(/\D/g, '')

  if (digits.length === 11 && digits.startsWith('8')) {
    digits = `7${digits.slice(1)}`
  }

  if (digits.length === 10) {
    digits = `7${digits}`
  }

  if (digits.length < 10 || digits.length > 15) {
    return ''
  }

  return digits
}
