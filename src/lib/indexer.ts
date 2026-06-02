import type { DocumentChunk, InvertedIndex, IndexEntry } from "./types";

/**
 * 构建倒排索引。
 * 对中文文本使用 bigram + 分词片段提取关键词，
 * 建立 关键词 → [{chunkId, frequency}] 的映射。
 */

const STOP_WORDS = new Set([
  "的", "了", "在", "是", "我", "有", "和", "就", "不", "人", "都", "一",
  "一个", "上", "也", "很", "到", "说", "要", "去", "你", "会", "着",
  "没有", "看", "好", "自己", "这", "他", "她", "它", "们", "那", "些",
  "所", "为", "所以", "因为", "但是", "然而", "而且", "或者", "如果",
  "可以", "这个", "那个", "什么", "怎么", "哪", "吗", "啊", "呢", "吧",
  "被", "把", "从", "对", "与", "及", "其", "或", "但", "而", "且",
  "a", "an", "the", "is", "are", "was", "were", "be", "been", "being",
  "have", "has", "had", "do", "does", "did", "will", "would", "could",
  "should", "may", "might", "can", "shall", "to", "of", "in", "for",
  "on", "with", "at", "by", "from", "as", "into", "through", "during",
  "before", "after", "above", "below", "between", "under", "again",
  "further", "then", "once", "here", "there", "when", "where", "why",
  "how", "all", "both", "each", "few", "more", "most", "other", "some",
  "such", "no", "nor", "not", "only", "own", "same", "so", "than",
  "too", "very", "just", "about", "over", "also",
]);

function extractKeywords(text: string): string[] {
  const keywords: string[] = [];

  // 去掉标点和空白，保留有意义字符
  const cleaned = text
    .replace(/[，。！？、；：""''（）【】《》\s\n\r\t,\.!\?;:'"()\[\]{}<>@#$%^&*+=~`|\\/\-]+/g, " ")
    .trim();

  if (!cleaned) return keywords;

  // 按空格分词（处理中英混合情况）
  const segments = cleaned.split(/\s+/);

  for (const seg of segments) {
    // 英文/数字词直接保留
    if (/^[a-zA-Z0-9]+$/.test(seg) && seg.length >= 2) {
      keywords.push(seg.toLowerCase());
      continue;
    }

    // 中文：提取 bigram 和 trigram
    if (seg.length >= 2) {
      for (let i = 0; i < seg.length - 1; i++) {
        const bigram = seg.slice(i, i + 2);
        if (!STOP_WORDS.has(bigram)) {
          keywords.push(bigram);
        }
      }
    }
    if (seg.length >= 3) {
      for (let i = 0; i < seg.length - 2; i++) {
        const trigram = seg.slice(i, i + 3);
        if (!STOP_WORDS.has(trigram)) {
          keywords.push(trigram);
        }
      }
    }
    // 保留原始分词段（如果够长且有中文）
    if (seg.length >= 3 && /[一-鿿]/.test(seg)) {
      keywords.push(seg);
    }
  }

  return keywords;
}

export function buildIndex(chunks: DocumentChunk[]): InvertedIndex {
  const index: InvertedIndex = new Map();

  for (const chunk of chunks) {
    const keywords = extractKeywords(chunk.content);
    const freqMap = new Map<string, number>();
    for (const kw of keywords) {
      freqMap.set(kw, (freqMap.get(kw) || 0) + 1);
    }

    for (const [kw, freq] of freqMap) {
      const entry: IndexEntry = { chunkId: chunk.id, frequency: freq };
      const existing = index.get(kw);
      if (existing) {
        existing.push(entry);
      } else {
        index.set(kw, [entry]);
      }
    }
  }

  return index;
}

/**
 * 直接对一段查询文本提取关键词
 */
export function extractQueryKeywords(query: string): string[] {
  return extractKeywords(query);
}
