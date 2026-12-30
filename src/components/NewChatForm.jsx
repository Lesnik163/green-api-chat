import { normalizePhone } from '../utils/chat.js'

export default function NewChatForm({
  phone,
  creatingChat,
  createError,
  onPhoneChange,
  onCreateChat,
}) {
  const canCreate = Boolean(normalizePhone(phone) && !creatingChat)

  return (
    <form className="new-chat" onSubmit={onCreateChat}>
      <input
        value={phone}
        onChange={(event) => onPhoneChange(event.target.value)}
        placeholder="Номер телефона"
        inputMode="tel"
        disabled={creatingChat}
      />
      <button className="primary-btn" type="submit" disabled={!canCreate}>
        {creatingChat ? 'Проверяем...' : 'Создать'}
      </button>
      {createError && <p className="new-chat-error">{createError}</p>}
    </form>
  )
}
