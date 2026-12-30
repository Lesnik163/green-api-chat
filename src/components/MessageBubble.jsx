export default function MessageBubble({ message }) {
  return (
    <article className={`bubble ${message.outgoing ? 'out' : 'in'}`}>
      {message.text}
      <time>{message.time}</time>
    </article>
  )
}
