import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 30;

async function fetchWebsiteText(
  url: string
): Promise<{ text: string; sources: string[] }> {
  const sources: string[] = [];
  const texts: string[] = [];

  const pagesToTry = [url, `${url.replace(/\/$/, "")}/about`];

  for (const pageUrl of pagesToTry) {
    try {
      const res = await fetch(pageUrl, {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (compatible; VCIntel/1.0; +https://vcapp.io/bot)",
          Accept: "text/html",
        },
        signal: AbortSignal.timeout(8000),
      });

      if (!res.ok) continue;

      const html = await res.text();

      const text = html
        .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, " ")
        .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, " ")
        .replace(/<[^>]+>/g, " ")
        .replace(/\s{2,}/g, " ")
        .trim()
        .slice(0, 6000);

      if (text.length > 200) {
        texts.push(text);
        sources.push(pageUrl);
      }
    } catch {
      // ignore failed pages
    }
  }

  return { text: texts.join("\n\n---\n\n"), sources };
}

export async function POST(req: NextRequest) {
  try {
    const { website, companyName } = await req.json();

    if (!website) {
      return NextResponse.json(
        { error: "website is required" },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "Gemini API key not configured" },
        { status: 500 }
      );
    }

    // Fetch website content
    const { text, sources } = await fetchWebsiteText(website);

    if (!text) {
      return NextResponse.json(
        {
          error:
            "Could not fetch website content. The site may block automated requests.",
        },
        { status: 422 }
      );
    }

    // Detect derived signals
    const derivedSignals: string[] = [];
    const lowerText = text.toLowerCase();

    if (
      lowerText.includes("careers") ||
      lowerText.includes("we're hiring") ||
      lowerText.includes("open roles")
    )
      derivedSignals.push("🚀 Actively hiring — careers page detected");

    if (
      lowerText.includes("blog") ||
      lowerText.includes("articles") ||
      lowerText.includes("insights")
    )
      derivedSignals.push("📝 Blog or content marketing detected");

    if (
      lowerText.includes("changelog") ||
      lowerText.includes("release notes")
    )
      derivedSignals.push("📋 Changelog or release notes found");

    if (
      lowerText.includes("pricing") ||
      lowerText.includes("per month") ||
      lowerText.includes("per seat")
    )
      derivedSignals.push("💰 Pricing page detected — revenue signals");

    if (
      lowerText.includes("enterprise") ||
      lowerText.includes("sso") ||
      lowerText.includes("soc 2")
    )
      derivedSignals.push("🏢 Enterprise-ready offering detected");

    if (
      lowerText.includes("api") ||
      lowerText.includes("developer") ||
      lowerText.includes("sdk")
    )
      derivedSignals.push("⚡ Developer / API-first product");

    // ✅ Correct Gemini API call
    const geminiRes = await fetch(
      "https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `You are a VC analyst extracting structured intelligence from company website content.

Return ONLY valid JSON matching this exact schema:

{
  "summary": "1-2 sentence company summary",
  "whatTheyDo": ["bullet 1", "bullet 2", "bullet 3", "bullet 4"],
  "keywords": ["keyword1", "keyword2", "keyword3", "keyword4", "keyword5"]
}

Company: ${companyName}
Website: ${website}

Content:
${text}`,
                },
              ],
            },
          ],
          generationConfig: {
            temperature: 0.3,
            maxOutputTokens: 700,
          },
        }),
      }
    );

    if (!geminiRes.ok) {
      const err = await geminiRes.text();
      console.error("Gemini error:", err);
      return NextResponse.json(
        { error: "Gemini API error" },
        { status: 502 }
      );
    }

    const geminiData = await geminiRes.json();

    const rawContent =
      geminiData.candidates?.[0]?.content?.parts?.[0]?.text ?? "{}";

    let parsed: {
      summary?: string;
      whatTheyDo?: string[];
      keywords?: string[];
    } = {};

    try {
      parsed = JSON.parse(rawContent);
    } catch {
      const match = rawContent.match(/\{[\s\S]+\}/);
      if (match) parsed = JSON.parse(match[0]);
    }

    return NextResponse.json({
      summary: parsed.summary ?? "No summary available.",
      whatTheyDo: parsed.whatTheyDo ?? [],
      keywords: parsed.keywords ?? [],
      signals:
        derivedSignals.length > 0
          ? derivedSignals
          : ["🔍 No strong signals detected"],
      sources,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    console.error("Enrichment error:", err);
    return NextResponse.json(
      { error: "Failed to enrich company. Please try again." },
      { status: 500 }
    );
  }
}