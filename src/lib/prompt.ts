import type { DocumentChunk, Source } from "./types";

/**
 * 构建 RAG 系统提示词，将检索到的 chunk 拼接为上下文。
 */
export function buildRAGPrompt(
  question: string,
  chunks: DocumentChunk[]
): { systemPrompt: string; userPrompt: string; sources: Source[] } {
  const sources: Source[] = chunks.map((chunk) => ({
    documentName: chunk.metadata.documentName,
    chunkIndex: chunk.index,
    excerpt: chunk.content.slice(0, 150).replace(/\n/g, " "),
  }));

  const contextSections = chunks.map((chunk, i) => {
    return `[资料 ${i + 1}] (来源: ${chunk.metadata.documentName}, 片段 #${chunk.index + 1})\n${chunk.content}`;
  });

  const systemPrompt = `你是一位专业的求职顾问 AI。你的任务是基于用户提供的资料（JD、简历、项目文档等）回答求职相关问题。

## 重要规则

1. **只能基于提供的资料回答**，不要编造资料中没有的信息
2. 当做出判断或给出建议时，**必须引用具体的原文内容作为依据**，使用 [来源X] 标注
3. 如果资料不足以回答用户的问题，**明确告知**用户需要补充哪些信息
4. 回答要**结构清晰**，使用小标题、要点列表等格式
5. 保持专业、客观、有帮助的语调

## 回答格式示例

当分析"这个岗位看重什么能力"时：
- 先列出从 JD 中提取的关键要求（附 [来源X] 引用）
- 再逐一对照简历中的匹配项（附 [来源X] 引用）
- 最后给出差距分析和准备建议`;

  const userPrompt = `## 用户提供的资料

${contextSections.join("\n\n---\n\n")}

## 用户问题

${question}`;

  return { systemPrompt, userPrompt, sources };
}
