import Markdown from 'react-markdown'
import { Mark } from './Brand'

export default function Message({ message }) {
  const mine = message.role === 'user'
  const date = new Date(message.timestamp)
  return <article className={mine ? 'bubble' : 'answer'}>
    {!mine && <Mark />}
    <div className="min-w-0">
      {mine ? <p>{message.content}</p> : message.isImage
        ? <img src={message.content} alt="Generated artwork" className="rounded-2xl w-full max-w-md" />
        : <div className="reset-tw"><Markdown>{message.content}</Markdown></div>}
      {!Number.isNaN(date.getTime()) && <time title={date.toLocaleString()}>{date.toLocaleTimeString([], {hour:'numeric',minute:'2-digit'})}</time>}
    </div>
  </article>
}
