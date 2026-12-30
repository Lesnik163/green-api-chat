export default function Composer({ draft, onDraftChange, onSendMessage }) {
  return (
    <form className="composer" onSubmit={onSendMessage}>
      <input
        value={draft}
        onChange={(event) => onDraftChange(event.target.value)}
        placeholder="Сообщение"
      />
      <button className="primary-btn" type="submit" disabled={!draft.trim()}>
        Отправить
      </button>
    </form>
  )
}
