import type { DocumentChunk, InvertedIndex, RetrievalResult } from "./types";
import { extractQueryKeywords } from "./indexer";

/**
 * TF-IDF 检索器。
 *
 * TF (Term Frequency) = 关键词在 chunk 中出现的次数 / chunk 总词数
 * IDF (Inverse Document Frequency) = log(总 chunk 数 / 包含该关键词的 chunk 数)
 * Score = Σ(TF * IDF) for all query keywords
 */

export function retrieve(
  query: string,
  indexes: Map<string, InvertedIndex>,
  allChunks: DocumentChunk[],
  topK: number = 5
): RetrievalResult[] {
  const keywords = extractQueryKeywords(query);
  if (keywords.length === 0 || allChunks.length === 0) return [];

  const totalDocs = allChunks.length;

  // 计算每个候选 chunk 的得分
  const scores = new Map<string, number>();

  for (const kw of keywords) {
    // 收集所有包含该关键词的 chunk
    const postingList: { chunkId: string; frequency: number }[] = [];
    for (const [, index] of indexes) {
      const entries = index.get(kw);
      if (entries) {
        postingList.push(...entries);
      }
    }

    if (postingList.length === 0) continue;

    const docsWithTerm = new Set(postingList.map((e) => e.chunkId)).size;
    const idf = Math.log((totalDocs + 1) / (docsWithTerm + 1)) + 1;

    for (const entry of postingList) {
      const chunk = allChunks.find((c) => c.id === entry.chunkId);
      if (!chunk) continue;

      const totalTerms = chunk.content.length;
      const tf = entry.frequency / Math.max(totalTerms, 1);

      const currentScore = scores.get(entry.chunkId) || 0;
      scores.set(entry.chunkId, currentScore + tf * idf);
    }
  }

  // 排序并返回 top-K
  const ranked = Array.from(scores.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, topK)
    .map(([chunkId, score]) => ({
      chunk: allChunks.find((c) => c.id === chunkId)!,
      score,
    }))
    .filter((r) => r.chunk);

  return ranked;
}
