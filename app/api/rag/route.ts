// app/api/rag/route.ts
import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { createClient } from "@supabase/supabase-js";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SECRET_KEY!,
);

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const question =
      typeof body?.question === "string" ? body.question.trim() : "";

    if (!question || question.length > 1000) {
      return NextResponse.json(
        { error: "Question is required (max 1000 characters)" },
        { status: 400 },
      );
    }

    const queryEmb = await ai.models.embedContent({
      model: "gemini-embedding-001",
      contents: question,
      config: { outputDimensionality: 768, taskType: "RETRIEVAL_QUERY" },
    });
    const queryVector = queryEmb.embeddings?.[0]?.values;
    if (!queryVector) throw new Error("Query embedding failed");

    const { data: matches, error } = await supabase.rpc("match_documents", {
      query_embedding: queryVector,
      match_threshold: 0.45,
      match_count: 5,
    });
    if (error) throw error;

    const context = (matches ?? [])
      .map(
        (m: { content: string; metadata?: { source?: string } }, idx: number) =>
          `(${m.metadata?.source ?? "doc"}): ${m.content}`,
      )
      .join("\n\n");

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      config: {
        systemInstruction: [
          "You are a friendly assistant.",
          "For greetings and casual chat like 'hi' or 'thanks', reply naturally and briefly.",
          "For factual questions, answer using ONLY the retrieved context.",
          "If the answer is not in the context, say you don't know.",
          " Never use bracketed numbers or citations in your answer.",
          "Never mention the context, sources or retrieval. Just answer directly and naturally, as if you already know the facts.",
        ].join(" "),
      },
      contents: [
        {
          role: "user",
          parts: [
            {
              text: `CONTEXT:\n${context || "(no matching context)"}\n\nQUESTION:\n${question}`,
            },
          ],
        },
      ],
    });

    return NextResponse.json({
      answer: response.text,
      sources: [],
    });
  } catch (err) {
    console.error("RAG error:", err);
    return NextResponse.json(
      { error: "Failed to answer question" },
      { status: 500 },
    );
  }
}
