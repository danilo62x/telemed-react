import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import type { ChatMessage } from '@/data/types'
import { formatTime } from '@/lib/format'
import IconBase from '@/components/ui/IconBase'

interface Props {
  messages: ChatMessage[]
  /** send a new message as the doctor */
  onSend: (text: string) => void
}

export default function ChatPanel({ messages, onSend }: Props) {
  const { t, i18n } = useTranslation()
  const [text, setText] = useState('')
  const endRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages.length])

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const value = text.trim()
    if (!value) return
    onSend(value)
    setText('')
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex-1 space-y-3 overflow-y-auto no-scrollbar pr-1">
        {messages.length === 0 && (
          <p className="py-8 text-center text-sm text-muted">{t('chat.empty')}</p>
        )}
        {messages.map((m) => {
          const mine = m.sender === 'doctor'
          return (
            <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] ${mine ? 'items-end' : 'items-start'} flex flex-col`}>
                <div
                  className={`rounded-2xl px-3.5 py-2 text-sm ${
                    mine
                      ? 'rounded-br-sm bg-brand-500 text-white'
                      : 'rounded-bl-sm bg-gray-100 text-body dark:bg-gray-800'
                  }`}
                >
                  {m.text}
                </div>
                <span className="mt-1 px-1 text-[11px] text-muted">{formatTime(m.at, i18n.language)}</span>
              </div>
            </div>
          )
        })}
        <div ref={endRef} />
      </div>

      <form onSubmit={handleSubmit} className="mt-3 flex items-center gap-2">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={t('chat.placeholder')}
          className="focus-ring h-11 flex-1 rounded-lg border border-themed bg-transparent px-3.5 text-sm text-body"
        />
        <button
          type="submit"
          aria-label={t('chat.send')}
          className="flex h-11 w-11 items-center justify-center rounded-lg bg-brand-500 text-white transition hover:bg-brand-600 disabled:opacity-50"
          disabled={!text.trim()}
        >
          <IconBase name="send" size={18} />
        </button>
      </form>
    </div>
  )
}
