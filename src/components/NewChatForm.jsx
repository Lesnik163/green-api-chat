import { useEffect, useRef } from 'react'
import { normalizePhone } from '../utils/chat.js'

export default function NewChatForm({
  phone,
  creatingChat,
  createError,
  onPhoneChange,
  onCreateChat,
}) {
  const canCreate = Boolean(normalizePhone(phone) && !creatingChat)
  const phoneRef = useRef(null)

  useEffect(() => {
    phoneRef.current?.focus()
  }, [])

  return (
    <form className="new-chat" id="new-chat-form" onSubmit={onCreateChat} aria-busy={creatingChat}>
      <input
        ref={phoneRef}
        value={phone}
        onChange={(event) => onPhoneChange(event.target.value)}
        placeholder="Номер телефона"
        type="tel"
        aria-label="Номер телефона"
        aria-describedby={createError ? 'new-chat-error' : undefined}
        readOnly={creatingChat}
      />
      <button className="primary-btn" type="submit" disabled={!canCreate}>
        {creatingChat ? 'Проверяем...' : 'Создать'}
      </button>
      {createError && <p className="new-chat-error" id="new-chat-error" role="alert">{createError}</p>}
    </form>
  )
}
