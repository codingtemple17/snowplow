import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export async function POST(req: NextRequest) {
  const { message } = await req.json();

  const response = await client.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 200,
    system: `Extract booking details from snow removal requests. Return ONLY valid JSON:
{
  "service": "driveway" | "sidewalk" | "full_property" | "parking_lot",
  "date": "today" | "tomorrow" | "YYYY-MM-DD",
  "time": "HH:MM" | "morning" | "afternoon" | null,
  "snowDepth": number | null,
  "urgent": boolean
}`,
    messages: [{ role: "user", content: message }],
  });

  const text = response.content[0].type === "text" ? response.content[0].text : "{}";
  
  try {
    const parsed = JSON.parse(text);
    return NextResponse.json(parsed);
  } catch {
    return NextResponse.json({ error: "Could not parse request" }, { status: 400 });
  }
}

