import { NextResponse } from "next/server";
import type { ChatRequest, ChatResponse } from "@/lib/types";
import { getAllIndexes, getAllDocuments } from "@/lib/store";
import { retrieve } from "@/lib/retriever";
import { buildRAGPrompt } from "@/lib/prompt";
import { callLLM } from "@/lib/llm";

export async function POST(request: Request) {
  try {
    const body: ChatRequest = await request.json();

    if (!body.question?.trim()) {
      return NextResponse.json({ error: "请输入问题" }, { status: 400 });
    }

    if (!body.apiKey?.trim()) {
      return NextResponse.json({ error: "请提供 API Key" }, { status: 400 });
    }

    // 收集所有 chunk 用于检索
    const allDocs = getAllDocuments();
    const allIndexes = getAllIndexes();

    if (allDocs.size === 0) {
      return NextResponse.json(
        { error: "请先上传文档（JD、简历等）再提问" },
        { status: 400 }
      );
    }

    const allChunks = Array.from(allDocs.values()).flatMap((doc) => doc.chunks);

    if (allChunks.length === 0) {
      return NextResponse.json(
        { error: "已上传的文档中没有有效内容" },
        { status: 400 }
      );
    }

    // TF-IDF 检索相关 chunks
    const results = retrieve(body.question, allIndexes, allChunks, 5);
    const retrievedChunks = results.map((r) => r.chunk);

    // 构建 RAG Prompt
    const { systemPrompt, userPrompt, sources } = buildRAGPrompt(
      body.question,
      retrievedChunks
    );

    // 调用 LLM
    const response = await callLLM({
      systemPrompt,
      userPrompt,
      apiKey: body.apiKey,
    });

    const result: ChatResponse = {
      answer: response.content,
      sources,
    };

    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "处理请求时出错";
    console.error("Chat error:", err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
