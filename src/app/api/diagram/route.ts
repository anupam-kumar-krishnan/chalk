import { NextResponse } from "next/server";
import { extractDiagram, parseArrows } from "@/lib/parse";
import { fail, getUser } from "@/lib/files";

export const maxDuration = 60;

// the second model is only used when the first is rate limited
const MODELS = ["gemini-3.5-flash-lite", "gemini-3.8-flash"];

const SYSTEM = `You turn a description or a document into one of four diagram templates. Reply with ONLY JSON:
{"type":"system","nodes":[{"id":"kebab-id","label":"Short title","about":"","icon":"server","fields":[],"methods":[]}],
"edges":[{"from":"id","to":"id","label":"short action"}]}

Choose "type" from what is asked for. An explicit request for a kind always wins.
- "system": architecture, services, databases, infrastructure.
- "userflow": the steps a person takes through a product. List nodes in step order.
- "api": one request passing through layers, endpoints, request flow. Give every node "about".
- "lld": low-level design, classes, objects, UML. Each node is a class with "fields" like "- name: string" and "methods" like "+ pay(): boolean". Edge "label" is "is a" (from child to parent), "contains", "uses" or a short verb.

Limits: at most 12 nodes, 5 fields and 4 methods per class. "label" at most 22 characters, "about" at most 32, edge "label" at most 18, field or method at most 36. Every edge must use existing node ids.
"icon" is one of: server, database, cache, queue, desktop, mobile, user, globe, cloud, api, settings, package, lock, mail, bell, card, gateway, storage, ai, search, firewall, webhook, scheduler, file.`;

export async function POST(req: Request) {
  // each call costs money, so only signed-in people can make one
  if (!(await getUser())) return fail(401, "Sign in again.");

  const { prompt } = await req.json();
  if (typeof prompt !== "string" || !prompt.trim())
    return fail(400, "Describe what to draw.");

  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    // No key: fall back to parsing "A -> B" lines so the canvas still works.
    const d = parseArrows(prompt);
    return d.nodes.length
      ? NextResponse.json(d)
      : fail(422, "Set GEMINI_API_KEY, or write lines like: A -> B -> C");
  }

  const body = JSON.stringify({
    systemInstruction: { parts: [{ text: SYSTEM }] },
    contents: [{ role: "user", parts: [{ text: prompt.slice(0, 12000) }] }],
    generationConfig: { responseMimeType: "application/json" },
  });

  try {
    for (const model of MODELS) {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        {
          method: "POST",
          headers: {
            "content-type": "application/json",
            "x-goog-api-key": key,
          },
          body,
          signal: AbortSignal.timeout(28000),
        },
      );
      if (res.status === 429 || res.status === 503) continue; // try the next model
      if (!res.ok) {
        console.error("Gemini error", model, res.status, await res.text());
        return fail(502, "The AI request failed. Try again.");
      }
      const data = await res.json();
      const reply: string =
        data.candidates?.[0]?.content?.parts
          ?.map((p: { text?: string }) => p.text ?? "")
          .join("") ?? "";
      const diagram = extractDiagram(reply);
      return diagram?.nodes.length
        ? NextResponse.json(diagram)
        : fail(502, "The AI reply wasn't a diagram. Try rephrasing.");
    }
    return fail(429, "The AI is busy. Try again in a minute.");
  } catch (e) {
    console.error("Gemini request failed", e);
    return fail(502, "The AI request failed. Try again.");
  }
}
