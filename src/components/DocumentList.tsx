"use client";

import { FileText, Trash2, Layers } from "lucide-react";
import type { DocumentListItem } from "@/lib/types";

interface Props {
  documents: DocumentListItem[];
  onDelete: (id: string) => void;
}

const formatLabels: Record<string, string> = {
  pdf: "PDF",
  docx: "DOCX",
  txt: "TXT",
  md: "MD",
};

export default function DocumentList({ documents, onDelete }: Props) {
  if (documents.length === 0) {
    return (
      <div className="text-center py-6">
        <FileText className="w-8 h-8 text-zinc-300 mx-auto mb-2" />
        <p className="text-sm text-zinc-400">暂无文档</p>
        <p className="text-xs text-zinc-300 mt-1">上传 JD 和简历开始使用</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {documents.map((doc) => (
        <div
          key={doc.id}
          className="flex items-center gap-3 p-3 bg-white border border-zinc-200 rounded-lg group hover:border-zinc-300 transition-colors"
        >
          <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center shrink-0">
            <FileText className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-zinc-800 truncate">{doc.name}</p>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-xs px-1.5 py-0.5 bg-zinc-100 text-zinc-500 rounded font-mono">
                {formatLabels[doc.name.split(".").pop()?.toLowerCase() || ""] || "FILE"}
              </span>
              <span className="text-xs text-zinc-400 flex items-center gap-1">
                <Layers className="w-3 h-3" />
                {doc.chunkCount} 个片段
              </span>
            </div>
          </div>
          <button
            onClick={() => onDelete(doc.id)}
            className="p-1.5 text-zinc-400 hover:text-red-500 hover:bg-red-50 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
            title="删除文档"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
