'use client'

import { useState, useRef, useEffect } from 'react'
import { Send, Bot, User, Sparkles, AlertCircle, RefreshCw, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Card } from '@/components/ui/card'
import ReactMarkdown from 'react-markdown'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'

const SUGGESTED_PROMPTS = [
  "How do I file an FIR?",
  "Draft a rental agreement",
  "Rights of a tenant in India",
  "Explain domestic violence laws"
]

export default function ChatBox() {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: "Hello! I'm your AI Legal Assistant. I can help you understand legal terms, draft simple documents, or summarize cases. How can I assist you today?",
    },
  ])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const scrollAreaRef = useRef(null)

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTo({
        top: scrollAreaRef.current.scrollHeight,
        behavior: 'smooth',
      })
    }
  }, [messages, isLoading])

  const handleSend = async (messageText = input) => {
    if (!messageText.trim() || isLoading) return

    const userMessage = { role: 'user', content: messageText }
    setMessages((prev) => [...prev, userMessage])
    setInput('')
    setIsLoading(true)

    try {
      const response = await fetch('/api/gemini', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: messageText,
          messages: messages.concat(userMessage).map(m => ({
            role: m.role === 'assistant' ? 'model' : 'user',
            parts: [{ text: m.content }]
          })),
          type: 'chat'
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to fetch response')
      }

      const data = await response.json()
      const aiMessage = { role: 'assistant', content: data.response }
      setMessages((prev) => [...prev, aiMessage])
    } catch (error) {
      console.error('Chat error:', error)
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: 'Sorry, I encountered an error. Please try again.' },
      ])
    } finally {
      setIsLoading(false)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const clearChat = () => {
    setMessages([
      {
        role: 'assistant',
        content: "Hello! I'm your AI Legal Assistant. I can help you understand legal terms, draft simple documents, or summarize cases. How can I assist you today?",
      },
    ])
  }

  return (
    <Card className="w-full h-[650px] flex flex-col bg-white border border-gray-100 shadow-xl rounded-2xl overflow-hidden relative">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-white z-20">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-lg shadow-primary/20">
            <Bot className="h-6 w-6 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-primary">NyayaSetu AI</h3>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
              <p className="text-xs text-muted-foreground uppercase tracking-wide font-medium">Online</p>
            </div>
          </div>
        </div>
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" onClick={clearChat} className="text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors">
                <RefreshCw className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Clear Chat</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>

      <div className="flex-1 overflow-hidden relative bg-slate-50/50">
        <ScrollArea className="h-full px-6 py-6" viewportRef={scrollAreaRef}>
          <div className="space-y-6 pb-4">
            {messages.map((m, index) => (
              <div
                key={index}
                className={`flex gap-4 ${m.role === 'user' ? 'flex-row-reverse' : 'flex-row'
                  } animate-in fade-in slide-in-from-bottom-2 duration-300`}
              >
                <div
                  className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center shadow-sm mt-1 ${m.role === 'user'
                    ? 'bg-secondary text-white'
                    : 'bg-white border border-gray-100 text-accent'
                    }`}
                >
                  {m.role === 'user' ? <User className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
                </div>

                <div
                  className={`group relative max-w-[85%] rounded-2xl px-5 py-3.5 shadow-sm text-sm leading-relaxed ${m.role === 'user'
                    ? 'bg-primary text-white rounded-tr-sm'
                    : 'bg-white text-gray-700 border border-gray-100 rounded-tl-sm'
                    }`}
                >
                  <div className={`prose ${m.role === 'user' ? 'prose-invert' : ''} max-w-none prose-sm prose-p:my-1 prose-headings:my-2 prose-ul:my-1`}>
                    <ReactMarkdown>
                      {m.content}
                    </ReactMarkdown>
                  </div>
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex gap-4 animate-pulse">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-white border border-gray-100 flex items-center justify-center text-accent mt-1">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div className="bg-white border border-gray-100 rounded-2xl rounded-tl-sm px-5 py-4 shadow-sm flex items-center space-x-1.5">
                  <div className="w-2 h-2 bg-accent rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                  <div className="w-2 h-2 bg-accent rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                  <div className="w-2 h-2 bg-accent rounded-full animate-bounce"></div>
                </div>
              </div>
            )}
            <div className="h-2" />
          </div>
        </ScrollArea>
      </div>

      {/* Suggestions - Show only when messages are few */}
      {messages.length < 3 && !isLoading && (
        <div className="px-6 py-2 bg-slate-50/50 overflow-x-auto flex gap-2 no-scrollbar">
          {SUGGESTED_PROMPTS.map((prompt, i) => (
            <button
              key={i}
              onClick={() => handleSend(prompt)}
              className="flex-shrink-0 text-xs bg-white border border-gray-200 hover:border-accent hover:text-accent text-gray-600 px-3 py-1.5 rounded-full transition-all shadow-sm whitespace-nowrap"
            >
              {prompt}
            </button>
          ))}
        </div>
      )}

      <div className="p-4 bg-white border-t border-gray-100">
        <div className="relative flex items-center gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask anything about legal justice..."
            className="flex-1 py-6 bg-gray-50 border-gray-200 focus:bg-white focus:border-accent focus:ring-accent/20 rounded-full text-base shadow-inner pl-6"
            disabled={isLoading}
          />
          <Button
            size="icon"
            onClick={() => handleSend()}
            disabled={!input.trim() || isLoading}
            className="h-12 w-12 bg-primary hover:bg-primary/90 text-white rounded-full shadow-lg transition-transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0"
          >
            <Send className="h-5 w-5 ml-0.5" />
          </Button>
        </div>

      </div>
    </Card>
  )
}
