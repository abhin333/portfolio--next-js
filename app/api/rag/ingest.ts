import { GoogleGenAI } from "@google/genai";
import { createClient } from "@supabase/supabase-js";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SECRET_KEY!,
);

function chunkText(text: string, size = 700, overlap = 100): string[] {
  const clean = text.trim();
  const chunks: string[] = [];
  let start = 0;

  while (start < clean.length) {
    let end = Math.min(start + size, clean.length);
    if (end < clean.length) {
      const space = clean.lastIndexOf(" ", end);
      if (space > start + overlap) end = space;
    }
    chunks.push(clean.slice(start, end).trim());
    if (end === clean.length) break;
    start = end - overlap;
  }
  return chunks.filter(Boolean);
}

export async function ingestDocument(rawText: string, source: string) {
  const chunks = chunkText(rawText);
  const rows = [];

  for (let i = 0; i < chunks.length; i += 100) {
    const batch = chunks.slice(i, i + 100);
    const res = await ai.models.embedContent({
      model: "gemini-embedding-001",
      contents: batch,
      config: { outputDimensionality: 768, taskType: "RETRIEVAL_DOCUMENT" },
    });

    for (const [j, content] of batch.entries()) {
      const embedding = res.embeddings?.[j]?.values;
      if (!embedding) throw new Error(`No embedding for chunk ${i + j}`);
      rows.push({ content, metadata: { source }, embedding });
    }
  }

  // Remove the old version of this source, then insert the new one
  const { error: delError } = await supabase
    .from("documents")
    .delete()
    .eq("metadata->>source", source);
  if (delError) throw delError;

  const { error } = await supabase.from("documents").insert(rows);
  if (error) throw error;

  return rows.length;
}
