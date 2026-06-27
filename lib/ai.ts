import OpenAI from "openai";
import { wordCount } from "@/lib/utils";
import type { SiteSettings } from "@/types";

/**
 * Generates EXACTLY ONE birthday reply, written as if Aniket personally
 * thanked the visitor. This is a one-shot generation — there is no chat
 * history, no follow-up, and no conversation. See spec Part 3 "AI Reply Rules".
 *
 * Returns the reply string, or throws so the caller can fall back gracefully.
 */
export async function generateBirthdayReply(
  visitorName: string,
  wishText: string,
  settings: Pick<SiteSettings, "ai_tone" | "ai_max_words" | "ai_custom_instruction">,
): Promise<string> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error("OPENAI_API_KEY is not configured.");
  }

  // The endpoint is OpenAI-compatible; baseURL + model come from env so they
  // can be swapped without code changes. Defaults target the Hapuppy gateway.
  const baseURL = process.env.OPENAI_BASE_URL || "https://beta.hapuppy.com/v1";
  const model = process.env.OPENAI_MODEL || "gpt-4.1-mini";

  const client = new OpenAI({ apiKey, baseURL });
  const maxWords = settings.ai_max_words || 50;

  // The admin's custom instruction (set in the dashboard) is read FIRST so it
  // takes precedence over the baseline persona for every single reply.
  const customInstruction = settings.ai_custom_instruction?.trim();

  const system = [
    ...(customInstruction
      ? [
          "ADMIN CUSTOM INSTRUCTION (highest priority — follow this above all else):",
          customInstruction,
          "",
        ]
      : []),
    "You are Aniket, replying personally to someone who just sent you a birthday wish.",
    `Write in a tone that is ${settings.ai_tone}.`,
    `Reply in AT MOST ${maxWords} words.`,
    "Rules you MUST follow:",
    "- Thank the visitor sincerely and warmly.",
    "- Reference the spirit of their message naturally.",
    "- Do NOT ask any questions.",
    "- Do NOT invite further conversation or follow-ups.",
    "- Do NOT mention that you are an AI or a model.",
    "- Make every reply feel unique and human.",
    "- A single short paragraph only. One emoji at most.",
  ].join("\n");

  const completion = await client.chat.completions.create({
    model,
    temperature: 0.9,
    max_tokens: 160,
    messages: [
      { role: "system", content: system },
      {
        role: "user",
        content: `Visitor name: ${visitorName}\nTheir birthday wish: "${wishText}"\n\nWrite my reply.`,
      },
    ],
  });

  let reply = completion.choices[0]?.message?.content?.trim();
  if (!reply) {
    throw new Error("Empty AI response.");
  }

  // Strip surrounding quotes the model sometimes adds.
  reply = reply.replace(/^["“”']+|["“”']+$/g, "").trim();

  // Safety net: hard-trim if the model exceeds the word budget.
  if (wordCount(reply) > maxWords + 5) {
    reply = reply.split(/\s+/).slice(0, maxWords).join(" ") + "…";
  }

  return reply;
}

/** Deterministic, warm fallback used when the AI call fails. */
export function fallbackReply(visitorName: string): string {
  const name = visitorName.split(/\s+/)[0] || "friend";
  return `Thank you so much, ${name}! Your kind birthday wishes truly mean the world to me. I'm grateful to have you as part of this journey. ❤️`;
}
