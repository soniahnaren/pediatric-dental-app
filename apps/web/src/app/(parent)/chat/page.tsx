'use client';

import { useState, useRef, useEffect, FormEvent } from 'react';
import { Send, Loader2, MessageCircle } from 'lucide-react';
import { Avatar } from '@/components/ui/Avatar';
import { useAuthStore } from '@/store/auth.store';
import { cn } from '@/lib/utils';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

const SUGGESTIONS = [
  "How do I help my child stop thumb-sucking?",
  "When should my baby's first tooth come in?",
  "Is fluoride safe for toddlers?",
  "How do I prepare my 4-year-old for their first dentist visit?",
];

export default function ChatPage() {
  const user = useAuthStore((s) => s.user);
  const accessToken = useAuthStore((s) => s.accessToken);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  async function send(text: string) {
    const userMsg: Message = { role: 'user', content: text };
    const newMessages: Message[] = [...messages, userMsg];
    setMessages([...newMessages, { role: 'assistant', content: '' }]);
    setInput('');
    setStreaming(true);

    abortRef.current = new AbortController();

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1'}/ai/chat`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
          },
          credentials: 'include',
          body: JSON.stringify({ messages: newMessages }),
          signal: abortRef.current.signal,
        }
      );

      if (!res.ok || !res.body) {
        throw new Error('Stream failed');
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const lines = buffer.split('\n\n');
        buffer = lines.pop() ?? '';

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          const payload = line.slice(6);
          try {
            const event = JSON.parse(payload);
            if (event.delta) {
              setMessages((prev) => {
                const updated = [...prev];
                updated[updated.length - 1] = {
                  role: 'assistant',
                  content: updated[updated.length - 1].content + event.delta,
                };
                return updated;
              });
            }
            if (event.done) return;
          } catch {}
        }
      }
    } catch (err) {
      setMessages((prev) => {
        const updated = [...prev];
        updated[updated.length - 1] = {
          role: 'assistant',
          content: 'Sorry, I had trouble responding. Please try again.',
        };
        return updated;
      });
    } finally {
      setStreaming(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!input.trim() || streaming) return;
    send(input.trim());
  }

  return (
    <div className="max-w-3xl mx-auto h-[calc(100vh-9rem)] flex flex-col">
      <header className="flex items-center gap-3 mb-4">
        <div className="w-12 h-12 rounded-2xl bg-violet-50 text-violet-600 flex items-center justify-center">
          <MessageCircle className="w-6 h-6" />
        </div>
        <div>
          <h1 className="font-display text-2xl text-ink-900">Ask DentiBuddy</h1>
          <p className="text-sm text-ink-600">Your AI assistant for non-emergency dental questions.</p>
        </div>
      </header>

      <div ref={scrollRef} className="flex-1 overflow-y-auto card mb-4 space-y-4">
        {messages.length === 0 && (
          <div className="text-center py-8">
            <div className="text-5xl mb-3" aria-hidden>💬</div>
            <h2 className="font-display text-lg text-ink-900 mb-2">How can I help today?</h2>
            <p className="text-sm text-ink-600 mb-5">Try one of these or ask anything about your child&apos;s dental care.</p>
            <div className="grid sm:grid-cols-2 gap-2 max-w-xl mx-auto">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => send(s)}
                  className="text-left p-3 rounded-xl border border-ink-100 hover:border-violet-400 hover:bg-violet-50 text-sm text-ink-800 transition"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m, i) => (
          <Bubble key={i} role={m.role} content={m.content} userName={user?.fullName ?? 'You'} />
        ))}

        {streaming && messages[messages.length - 1]?.content === '' && (
          <div className="flex items-center gap-2 text-ink-400 text-sm">
            <Loader2 className="w-4 h-4 animate-spin" />
            DentiBuddy is thinking...
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about brushing, teething, diet, anxiety..."
          disabled={streaming}
          className="input-base flex-1"
        />
        <button
          type="submit"
          disabled={streaming || !input.trim()}
          className="btn-primary px-5"
          aria-label="Send"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>

      <p className="text-xs text-ink-400 text-center mt-2">
        DentiBuddy can make mistakes. For emergencies use the Emergency page. For diagnoses, see a pediatric dentist.
      </p>
    </div>
  );
}

function Bubble({ role, content, userName }: { role: 'user' | 'assistant'; content: string; userName: string }) {
  const isUser = role === 'user';
  return (
    <div className={cn('flex gap-3', isUser && 'flex-row-reverse')}>
      {isUser ? (
        <Avatar name={userName} size="sm" />
      ) : (
        <div className="w-8 h-8 rounded-full bg-violet-50 text-violet-600 flex items-center justify-center text-base shrink-0">
          🦷
        </div>
      )}
      <div
        className={cn(
          'max-w-[75%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap',
          isUser ? 'bg-mint-400 text-white' : 'bg-ink-50 text-ink-900'
        )}
      >
        {content || '...'}
      </div>
    </div>
  );
}
