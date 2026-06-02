import type { Document, DocumentChunk, DocumentListItem, InvertedIndex } from "./types";

/** 内存文档存储 */
const documents = new Map<string, Document>();
const indexes = new Map<string, InvertedIndex>();

function generateId(): string {
  return `doc_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export function addDocument(
  name: string,
  fileType: string,
  chunks: DocumentChunk[]
): Document {
  const id = generateId();
  const doc: Document = {
    id,
    name,
    chunks,
    createdAt: new Date().toISOString(),
    fileType,
  };
  documents.set(id, doc);
  return doc;
}

export function getDocument(id: string): Document | undefined {
  return documents.get(id);
}

export function removeDocument(id: string): boolean {
  documents.delete(id);
  indexes.delete(id);
  return true;
}

export function listDocuments(): DocumentListItem[] {
  return Array.from(documents.values()).map((doc) => ({
    id: doc.id,
    name: doc.name,
    chunkCount: doc.chunks.length,
    createdAt: doc.createdAt,
  }));
}

export function setDocumentIndex(id: string, index: InvertedIndex): void {
  indexes.set(id, index);
}

export function getDocumentIndex(id: string): InvertedIndex | undefined {
  return indexes.get(id);
}

export function getAllIndexes(): Map<string, InvertedIndex> {
  return new Map(indexes);
}

export function getAllDocuments(): Map<string, Document> {
  return new Map(documents);
}

export function clearAll(): void {
  documents.clear();
  indexes.clear();
}
