/** 文档分块 */
export interface DocumentChunk {
  id: string;
  documentId: string;
  content: string;
  index: number;
  metadata: {
    documentName: string;
    startChar: number;
    endChar: number;
  };
}

/** 已上传文档 */
export interface Document {
  id: string;
  name: string;
  chunks: DocumentChunk[];
  createdAt: string;
  fileType: string;
}

/** 对话消息 */
export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: Source[];
  timestamp: string;
}

/** 引用来源 */
export interface Source {
  documentName: string;
  chunkIndex: number;
  excerpt: string;
}

/** 聊天请求 */
export interface ChatRequest {
  question: string;
  apiKey: string;
}

/** 聊天响应 */
export interface ChatResponse {
  answer: string;
  sources: Source[];
}

/** 文档列表项 */
export interface DocumentListItem {
  id: string;
  name: string;
  chunkCount: number;
  createdAt: string;
}

/** 倒排索引条目 */
export interface IndexEntry {
  chunkId: string;
  frequency: number;
}

/** 倒排索引：关键词 → 索引条目列表 */
export type InvertedIndex = Map<string, IndexEntry[]>;

/** TF-IDF 检索结果 */
export interface RetrievalResult {
  chunk: DocumentChunk;
  score: number;
}
