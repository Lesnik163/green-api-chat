export default function Composer({
  draft,
  sending,
  sendError,
  onDraftChange,
  onSendMessage,
}) {
  return (
    <div className="composer-wrap">
      {sendError && <p className="composer-error">{sendError}</p>}
      <form className="composer" onSubmit={onSendMessage}>
        <input
          value={draft}
          onChange={(event) => onDraftChange(event.target.value)}
          placeholder="Сообщение"
          disabled={sending}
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
