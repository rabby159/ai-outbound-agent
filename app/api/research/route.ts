import { NextResponse } from "next/server";
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

export async function POST(req: Request) {
  try {
    const { website, contactName, companyName } = await req.json();

    if (!website) {
      return NextResponse.json(
        { error: "Website URL is required" },
        { status: 400 }
      );
    }

    // 1. Ensure URL has protocol
    const formattedUrl = website.startsWith("http")
      ? website
      : `https://${website}`;

    // 2. Scrape website using Jina Reader
    const jinaRes = await fetch(`https://r.jina.ai/${formattedUrl}`, {
      headers: { Accept: "text/plain" },
    });

    const websiteContent = jinaRes.ok
      ? (await jinaRes.text()).slice(0, 4000)
      : "No website content could be fetched.";

    // 3. Generate Structured JSON using Gemini
    const prompt = `
You are a B2B GTM specialist writing outbound research for US home service businesses (HVAC, Plumbing, Roofing).

Analyze the website content below and return structured research:
- serviceSummary: 1 short sentence describing what they offer and where.
- automationGap: 1 short sentence spotting a likely lead-capture, booking, or follow-up automation gap.
- icebreaker: 1 casual, non-salesy cold email opening line (max 20 words, no "Hi" or "Hope you're well").
- coldEmail: A crisp 3-sentence cold email pitching AI lead-capture/speed-to-lead automation, starting with the icebreaker and ending with a soft question CTA.

Contact Name: ${contactName || "there"}
Company Name: ${companyName || "the company"}
Website Content:
${websiteContent}
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            serviceSummary: { type: Type.STRING },
            automationGap: { type: Type.STRING },
            icebreaker: { type: Type.STRING },
            coldEmail: { type: Type.STRING },
          },
          required: [
            "serviceSummary",
            "automationGap",
            "icebreaker",
            "coldEmail",
          ],
        },
      },
    });

    const result = JSON.parse(response.text || "{}");

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error: any) {
    console.error("Research API Error:", error);
    return NextResponse.json(
      { error: error.message || "Something went wrong" },
      { status: 500 }
    );
  }
}