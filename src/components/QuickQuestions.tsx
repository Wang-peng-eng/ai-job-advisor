"use client";

import { Sparkles } from "lucide-react";

interface Props {
  questions: string[];
  onSelect: (question: string) => void;
  disabled: boolean;
}

export default function QuickQuestions({ questions, onSelect, disabled }: Props) {
  if (questions.length === 0) return null;

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-1.5 text-xs font-medium text-zinc-500">
        <Sparkles className="w-3.5 h-3.5" />
        快捷提问
      </div>
      <div className="flex flex-wrap gap-2">
        {questions.map((q, i) => (
          <button
            key={i}
            onClick={() => onSelect(q)}
            disabled={disabled}
            className="text-xs px-3 py-1.5 bg-white border border-zinc-200 rounded-full text-zinc-600 hover:border-indigo-300 hover:text-indigo-600 hover:bg-indigo-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {q}
          </button>
        ))}
      </div>
    </div>
  );
}
