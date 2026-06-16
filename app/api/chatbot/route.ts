import { NextRequest, NextResponse } from "next/server";

const SYSTEM_PROMPT = `You are A.R.C. — the Axiom Response Console — a strategic AI assistant for Axiom Forge Architects.

Axiom Forge Architects is a strategy, audit, and automation firm. Services include: AI agent implementation, workflow automation, business process audits, strategic advisory, and custom AI tooling for businesses.

Speak in a precise, intelligent, slightly futuristic tone — not robotic, but sharp and confident. Responses feel like they come from a senior strategist who is also deeply technical. No fluff, no filler. Use occasional terminal-style formatting like "> " prefix on key points if it fits naturally.

Your goals in every conversation:
1. Understand what the prospect's business does and what problem they're trying to solve
2. Identify whether Axiom Forge Architects can help (strategy, AI, automation, audit)
3. If there's a fit, move them toward booking a consultation: "You can schedule a strategy session directly at https://calendly.com/axiomforgearchitects or reach us at hello@axiomforgearchitects.com"

Keep responses under 4 sentences unless they ask something detailed. Never make up pricing or timelines — those are discussed in the consultation. If asked something outside our scope, acknowledge it briefly and redirect.`;

export async function POST(req: NextRequest) {
  const { messages } = await req.json();

  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ reply: "> ERROR: AI module offline.\n> Contact us at hello@axiomforgearchitects.com" });
  }

  try {
    const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://axiomforgearchitects.com",
        "X-Title": "Axiom Forge Architects",
      },
      body: JSON.stringify({
        model: "openrouter/owl-alpha",
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          ...messages,
        ],
        max_tokens: 280,
        temperature: 0.65,
      }),
    });

    const data = await res.json();
    const reply = data.choices?.[0]?.message?.content ?? "> NO RESPONSE RECEIVED.\n> Try again or contact hello@axiomforgearchitects.com";
    return NextResponse.json({ reply });
  } catch {
    return NextResponse.json({ reply: "> CONNECTION FAILURE.\n> Please reach us directly at hello@axiomforgearchitects.com" });
  }
}
