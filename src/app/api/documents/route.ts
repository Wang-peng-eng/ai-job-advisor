import { NextResponse } from "next/server";
import { parseFile } from "@/lib/parser";
import { chunkText } from "@/lib/chunker";
import { buildIndex } from "@/lib/indexer";
import { addDocument, listDocuments, setDocumentIndex } from "@/lib/store";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "请上传文件" }, { status: 400 });
    }

    const allowedTypes = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "text/plain",
      "text/markdown",
      "text/x-markdown",
    ];

    if (!allowedTypes.includes(file.type) && !file.name.match(/\.(md|txt)$/i)) {
      return NextResponse.json(
        { error: `不支持的文件格式: ${file.type || file.name}` },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const { text } = await parseFile(buffer, file.name);

    if (!text || text.trim().length < 10) {
      return NextResponse.json(
        { error: "未能从文件中提取到有效文本内容" },
        { status: 400 }
      );
    }

    const doc = addDocument(file.name, file.type, []);

    const chunks = chunkText(text, doc.id, doc.name);
    doc.chunks = chunks;

    const index = buildIndex(chunks);
    setDocumentIndex(doc.id, index);

    return NextResponse.json({
      id: doc.id,
      name: doc.name,
      chunkCount: chunks.length,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "文件处理失败";
    console.error("Upload error:", err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json(listDocuments());
}
