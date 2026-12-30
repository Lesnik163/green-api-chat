import { MAX_MESSAGE_LENGTH } from '../utils/chats.js'

export default function Composer({
  draft,
  sending,
  sendError,
  setDraft,
  sendMessage,
}) {
  return (
    <div className="composer-wrap">
      {sendError && <p className="composer-error" role="alert">{sendError}</p>}
      <form className="composer" onSubmit={sendMessage} aria-busy={sending}>
        <input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Сообщение"
          aria-label="Сообщение"
          maxLength={MAX_MESSAGE_LENGTH}
          readOnly={sending}
        />
        <button
          className="primary-btn"
          type="submit"
          disabled={!draft.trim() || sending}
        >
          {sending ? 'Отправка...' : 'Отправить'}
        </button>
      </form>
    </div>
  )
}
