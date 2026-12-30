export function formatTime(date = new Date()) {
  return date.toLocaleTimeString('ru-RU', {
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function getInitials(title) {
  return title.replace(/\D/g, '').slice(-2) || title.slice(0, 2).toUpperCase()
}

export function normalizePhone(phone) {
  return phone.replace(/\D/g, '')
}
