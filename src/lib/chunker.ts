import type { DocumentChunk } from "./types";

/**
 * 文本分块策略：
 * - 优先按段落边界分割
 * - 长段落按句子边界二次分割
 * - 目标 chunk_size: ~500 中文字符
 * - 重叠: ~100 字符
 */

const TARGET_CHUNK_SIZE = 500;
const OVERLAP_SIZE = 100;
const MIN_CHUNK_LENGTH = 20;

export function chunkText(
  text: string,
  documentId: string,
  documentName: string,
  chunkSize = TARGET_CHUNK_SIZE,
  overlap = OVERLAP_SIZE
): DocumentChunk[] {
  const paragraphs = text.split(/\n\s*\n/);
  const rawChunks: string[] = [];

  for (const para of paragraphs) {
    const trimmed = para.trim();
    if (!trimmed) continue;

    if (trimmed.length <= chunkSize) {
      rawChunks.push(trimmed);
    } else {
      const sentences = trimmed.split(/(?<=[。！？.!?\n])/);
      let current = "";
      for (const sentence of sentences) {
        if (current.length + sentence.length > chunkSize && current.length > 0) {
          rawChunks.push(current.trim());
          const overlapText = current.slice(-overlap);
          current = overlapText + sentence;
        } else {
          current += sentence;
        }
      }
      if (current.trim()) {
        rawChunks.push(current.trim());
      }
    }
  }

  const chunks: DocumentChunk[] = [];
  let cursor = 0;

  for (let i = 0; i < rawChunks.length; i++) {
    const content = rawChunks[i];
    if (content.length < MIN_CHUNK_LENGTH) continue;

    const startChar = cursor;
    const endChar = cursor + content.length;
    cursor = endChar;

    chunks.push({
      id: `${documentId}_chunk_${i}`,
      documentId,
      content,
      index: i,
      metadata: {
        documentName,
        startChar,
        endChar,
      },
    });
  }

  return chunks;
}
