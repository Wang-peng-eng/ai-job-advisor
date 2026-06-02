"use client";

import { useState, useEffect, useCallback } from "react";
import type { DocumentListItem } from "@/lib/types";
import UploadZone from "@/components/UploadZone";
import DocumentList from "@/components/DocumentList";
import ChatPanel from "@/components/ChatPanel";
import { BriefcaseBusiness } from "lucide-react";

export default function Home() {
  const [documents, setDocuments] = useState<DocumentListItem[]>([]);

  const loadDocuments = useCallback(async () => {
    try {
      const res = await fetch("/api/documents");
      if (res.ok) {
        setDocuments(await res.json());
      }
    } catch {
      // API unreachable — likely in build/SSR
    }
  }, []);

  useEffect(() => {
    loadDocuments();
  }, [loadDocuments]);

  const handleDelete = useCallback(
    async (id: string) => {
      await fetch(`/api/documents/${id}`, { method: "DELETE" });
      loadDocuments();
    },
    [loadDocuments]
  );

  const handleUploaded = useCallback(() => {
    loadDocuments();
  }, [loadDocuments]);

  return (
    <div className="flex flex-col h-screen">
      {/* Header */}
      <header className="shrink-0 h-14 border-b border-zinc-200 bg-white flex items-center px-6 gap-3">
        <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
          <BriefcaseBusiness className="w-4 h-4 text-white" />
        </div>
        <div>
          <h1 className="text-sm font-semibold text-zinc-900">AI 求职顾问</h1>
          <p className="text-xs text-zinc-400">RAG 智能求职问答</p>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <span className="text-xs text-zinc-400 bg-zinc-100 px-2 py-1 rounded-full">
            {documents.length > 0
              ? `${documents.length} 个文档已加载`
              : "等待上传文档"}
          </span>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar */}
        <aside className="w-80 shrink-0 border-r border-zinc-200 bg-zinc-50 flex flex-col overflow-hidden">
          <div className="p-4 border-b border-zinc-200">
            <h2 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-3">
              知识库文档
            </h2>
            <UploadZone onUploaded={handleUploaded} />
          </div>
          <div className="flex-1 overflow-y-auto p-4">
            <DocumentList documents={documents} onDelete={handleDelete} />
          </div>
        </aside>

        {/* Right Chat Area */}
        <main className="flex-1 flex flex-col overflow-hidden bg-zinc-50">
          <ChatPanel documents={documents} />
        </main>
      </div>
    </div>
  );
}
