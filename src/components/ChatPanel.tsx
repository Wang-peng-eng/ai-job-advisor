"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import type { ChatMessage, DocumentListItem } from "@/lib/types";
import { Send, Loader2, AlertCircle, Key, Eye, EyeOff } from "lucide-react";
import MessageBubble from "./MessageBubble";
import QuickQuestions from "./QuickQuestions";

interface Props {
  documents: DocumentListItem[];
}

export default function ChatPanel({ documents }: Props) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [apiKey, setApiKey] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [questions, setQuestions] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const loadedDocIds = useRef<string>("");

  // 文档变更时加载快捷问题
  const docIds = documents.map((d) => d.id).join(",");
  useEffect(() => {
    if (docIds === loadedDocIds.current) return;
    loadedDocIds.current = docIds;

    fetch("/api/questions", { method: "POST" })
      .then((r) => r.json())
      .then(setQuestions)
      .catch(() => {});
  }, [docIds]);

  // 自动滚动到最新消息
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = useCallback(
    async (question: string) => {
      if (!question.trim() || loading) return;

      if (!apiKey.trim()) {
        setError("请先输入 DeepSeek API Key");
        return;
      }

      setError(null);
      const userMsg: ChatMessage = {
        id: `msg_${Date.now()}`,
        role: "user",
        content: question,
        timestamp: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, userMsg]);
      setInput("");
      setLoading(true);

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ question, apiKey }),
        });

        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || "请求失败");
        }

        const assistantMsg: ChatMessage = {
          id: `msg_${Date.now() + 1}`,
          role: "assistant",
          content: data.answer,
          sources: data.sources,
          timestamp: new Date().toISOString(),
        };

        setMessages((prev) => [...prev, assistantMsg]);
      } catch (err) {
        const message = err instanceof Error ? err.message : "请求失败";
        setError(message);
      } finally {
        setLoading(false);
      }
    },
    [apiKey, loading]
  );

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  const hasDocs = documents.length > 0;

  return (
    <div className="flex flex-col h-full">
      {/* API Key 输入 */}
      <div className="px-4 py-3 border-b border-zinc-200 bg-white">
        <div className="flex items-center gap-2">
          <Key className="w-4 h-4 text-zinc-400 shrink-0" />
          <div className="relative flex-1">
            <input
              type={showKey ? "text" : "password"}
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="输入 DeepSeek API Key"
              className="w-full text-sm px-3 py-1.5 pr-8 border border-zinc-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400"
            />
            <button
              onClick={() => setShowKey(!showKey)}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600"
            >
              {showKey ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
      </div>

      {/* 消息列表 */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {messages.length === 0 && !loading && (
          <div className="text-center py-8">
            <p className="text-sm text-zinc-500 mb-4">
              {hasDocs ? "开始提问吧" : "请先上传 JD 和简历文档"}
            </p>
            {hasDocs && (
              <QuickQuestions
                questions={questions}
                onSelect={(q) => sendMessage(q)}
                disabled={loading}
              />
            )}
          </div>
        )}

        {messages.map((msg) => (
          <MessageBubble key={msg.id} message={msg} />
        ))}

        {loading && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-full bg-zinc-200 flex items-center justify-center">
              <Loader2 className="w-4 h-4 text-zinc-500 animate-spin" />
            </div>
            <div className="bg-white border border-zinc-200 rounded-2xl rounded-tl-md px-4 py-3">
              <div className="flex items-center gap-2 text-sm text-zinc-400">
                <span className="w-2 h-2 bg-indigo-400 rounded-full animate-pulse" />
                正在检索资料并生成回答...
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            {error}
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* 输入区域 */}
      <div className="px-4 py-3 border-t border-zinc-200 bg-white">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              hasDocs
                ? "输入求职问题，如「这个岗位看重什么？」"
                : "请先上传文档"
            }
            disabled={!hasDocs || loading}
            className="flex-1 text-sm px-4 py-2.5 border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 disabled:bg-zinc-50 disabled:text-zinc-400"
          />
          <button
            onClick={() => sendMessage(input)}
            disabled={!input.trim() || loading || !hasDocs}
            className="px-4 py-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex items-center gap-1.5"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
