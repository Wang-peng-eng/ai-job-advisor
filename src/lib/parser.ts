/**
 * 文档解析器：支持 PDF、DOCX、TXT、MD 格式。
 * 在服务端 (Node.js) 运行。
 */

export type SupportedFormat = "pdf" | "docx" | "txt" | "md";

export async function parseFile(
  buffer: Buffer,
  fileName: string
): Promise<{ text: string; format: SupportedFormat }> {
  const ext = fileName.split(".").pop()?.toLowerCase() || "";

  switch (ext) {
    case "pdf":
      return { text: await parsePdf(buffer), format: "pdf" };
    case "docx":
      return { text: await parseDocx(buffer), format: "docx" };
    case "md":
    case "markdown":
      return { text: buffer.toString("utf-8"), format: "md" };
    case "txt":
    default:
      return { text: buffer.toString("utf-8"), format: "txt" };
  }
}

async function parsePdf(buffer: Buffer): Promise<string> {
  // pdf-parse 1.x is a CommonJS module with a single default export function
  const mod = await import("pdf-parse") as { default: (buf: Buffer) => Promise<{ text: string }> };
  const pdfParse = mod.default;
  const data = await pdfParse(buffer);
  return data.text || "";
}

async function parseDocx(buffer: Buffer): Promise<string> {
  const mammoth = await import("mammoth");
  const result = await mammoth.extractRawText({ buffer });
  return result.value || "";
}
