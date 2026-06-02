import { NextResponse } from "next/server";
import { listDocuments } from "@/lib/store";

/**
 * 根据已上传的文档动态生成快捷问题。
 * 如果用户已上传 JD 和简历，则生成更具体的匹配类问题。
 */
export async function POST() {
  const docs = listDocuments();

  const baseQuestions = [
    "这个岗位最看重的3项核心能力是什么？",
    "我的简历和这个岗位的匹配度如何？",
    "面试中可能会被问到哪些技术问题？",
    "我应该在面试前重点准备什么？",
    "这份简历有哪些可以改进的地方？",
  ];

  // 如果有多个文档，说明用户可能上传了 JD + 简历，增加对比类问题
  if (docs.length >= 2) {
    const extraQuestions = [
      "我的经历中哪些点最符合 JD 要求？",
      "JD 中有哪些要求是我目前不具备的？",
      "基于我的背景，在面试中应该如何定位自己？",
    ];
    return NextResponse.json([...baseQuestions, ...extraQuestions]);
  }

  return NextResponse.json(baseQuestions);
}
