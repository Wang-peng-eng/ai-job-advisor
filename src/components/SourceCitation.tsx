"use client";

import type { Source } from "@/lib/types";

interface Props {
  sources: Source[];
}

export default function SourceCitation({ sources }: Props) {
  if (sources.length === 0) return null;

  return (
    <div className="mt-3 pt-3 border-t border-zinc-200">
      <p className="text-xs font-medium text-zinc-500 mb-2">引用来源</p>
      <div className="space-y-1.5">
        {sources.map((source, i) => (
          <div
            key={i}
            className="flex items-start gap-2 text-xs text-zinc-500 bg-zinc-50 rounded-lg p-2"
          >
            <span className="text-indigo-500 font-mono font-medium shrink-0">
              [{i + 1}]
            </span>
            <div className="min-w-0">
              <span className="font-medium text-zinc-600">{source.documentName}</span>
              <span className="text-zinc-400 mx-1">·</span>
              <span className="text-zinc-400">
                片段 #{source.chunkIndex + 1}
              </span>
              <p className="text-zinc-400 mt-0.5 truncate">&ldquo;{source.excerpt}&rdquo;</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
