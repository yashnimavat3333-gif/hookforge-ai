import { NextResponse } from "next/server";
import { generateAdScripts } from "@/lib/openai";

export async function POST(request: Request) {
  try {
    const { productText } = (await request.json()) as {
      productText?: string;
    };

    if (!productText || typeof productText !== "string") {
      return NextResponse.json(
        { error: "productText is required and must be a string." },
        { status: 400 }
      );
    }

    const result = await generateAdScripts(productText);

    return NextResponse.json(result);
  } catch (error) {
    console.error("Generate API error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Internal server error",
      },
      { status: 500 }
    );
  }
}
