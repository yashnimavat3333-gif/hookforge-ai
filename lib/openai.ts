import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export interface AdScripts {
  hooks: string[];
  scripts: string[];
  angles: string[];
  ctas: string[];
}

export async function generateAdScripts(
  productText: string
): Promise<AdScripts> {
  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      {
        role: "system",
        content: "You are an elite Shopify dropshipping ad strategist.",
      },
      {
        role: "user",
        content: `Given the following product information, generate ad copy elements. Return ONLY valid JSON in this exact format, with no extra text:\n\n{\n  "hooks": ["..."],\n  "scripts": ["..."],\n  "angles": ["..."],\n  "ctas": ["..."]\n}\n\nProduct:\n${productText}`,
      },
    ],
    temperature: 0.7,
  });

  const raw = response.choices[0]?.message?.content?.trim() ?? "";

  try {
    const parsed: AdScripts = JSON.parse(raw);
    return parsed;
  } catch {
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]) as AdScripts;
    }
    throw new Error(`Failed to parse OpenAI response as JSON:\n${raw}`);
  }
}
