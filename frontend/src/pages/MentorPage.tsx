import { useState, useRef, useEffect } from 'react'
import api from '../utils/api'
import { ChatMessage } from '../types'
import { Send, Bot, User, Loader2 } from 'lucide-react'

const CONTEXTS = ['general', 'career', 'interview', 'coding'] as const
type Context = typeof CONTEXTS[number]

const contextLabels: Record<Context, string> = {
  general: '🤖 General', career: '🎯 Career', interview: '🎤 Interview', coding: '💻 Coding'
}

const starters = [
  'What career should I pursue with Python and Machine Learning skills?',
  'How do I prepare for a software engineering interview at TCS?',
  'What is the difference between Array and Linked List?',
  'How can I improve my resume for a data science role?',
]

export default function MentorPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'assistant', content: "Hi! I'm EduBot, your AI career mentor. I can help with career guidance, interview prep, coding concepts, or study planning. What's on your mind?" }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [context, setContext] = useState<Context>('general')
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages])

  const send = async (text?: string) => {
    const msg = text || input.trim()
    if (!msg || loading) return
    setInput('')
    const newMessages: ChatMessage[] = [...messages, { role: 'user', content: msg }]
    setMessages(newMessages)
    setLoading(true)
    try {
      const { data } = await api.post('/ai/chat', {
        message: msg,
        history: newMessages.slice(-10),
        context
      })
      const reply = typeof data?.response === 'string' ? data.response : JSON.stringify(data?.response ?? '')
      setMessages(prev => [...prev, { role: 'assistant', content: reply }])
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, I had trouble responding. Please try again.' }])
    } finally { setLoading(false) }
  }

  return (
    <div className="flex flex-col h-[calc(100vh-96px)]">
      <div className="mb-4">
        <h1 className="page-title">AI Personal Mentor</h1>
        <p className="page-sub">Ask career questions, get coding help, interview tips and study guidance</p>
        {/* Context selector */}
        <div className="flex gap-2 mt-3">
          {CONTEXTS.map(c => (
            <button key={c} onClick={() => setContext(c)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                context === c ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}>{contextLabels[c]}</button>
          ))}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto card p-4 space-y-4 mb-4">
        {messages.map((msg, i) => (
          <div key={`msg-${i}`} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
            <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
              msg.role === 'assistant' ? 'bg-primary-100' : 'bg-gray-200'
            }`}>
              {msg.role === 'assistant' ? <Bot size={14} className="text-primary-600" /> : <User size={14} className="text-gray-600" />}
            </div>
            <div className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
              msg.role === 'assistant'
                ? 'bg-gray-50 text-gray-800 rounded-tl-sm'
                : 'bg-primary-600 text-white rounded-tr-sm'
            }`}>
              <p className="whitespace-pre-wrap">{msg.content}</p>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex gap-3">
            <div className="w-7 h-7 rounded-full bg-primary-100 flex items-center justify-center shrink-0">
              <Bot size={14} className="text-primary-600" />
            </div>
            <div className="bg-gray-50 rounded-2xl rounded-tl-sm px-4 py-3">
              <Loader2 size={16} className="animate-spin text-gray-400" />
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Starters */}
      {messages.length === 1 && (
        <div className="flex flex-wrap gap-2 mb-3">
          {starters.map(s => (
            <button key={s} onClick={() => send(s)}
              className="text-xs bg-primary-50 text-primary-700 border border-primary-100 rounded-full px-3 py-1.5 hover:bg-primary-100 transition-colors text-left">
              {s}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div className="flex gap-3">
        <input
          value={input} onChange={e => setInput(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() } }}
          placeholder="Ask me anything about your career..."
          className="input flex-1"
        />
        <button onClick={() => send()} disabled={!input.trim() || loading}
          className="btn-primary px-4 flex items-center gap-2">
          <Send size={16} /> Send
        </button>
      </div>
    </div>
  )
}