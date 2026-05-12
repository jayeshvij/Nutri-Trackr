import { Router, type Request, type Response } from "express";
import OpenAI from "openai";

const router = Router();

const openai = new OpenAI({
  baseURL: process.env["AI_INTEGRATIONS_OPENAI_BASE_URL"],
  apiKey: process.env["AI_INTEGRATIONS_OPENAI_API_KEY"],
});

router.post("/analyze", async (req: Request, res: Response) => {
  const { ingredients, barcode, productName, userAllergens = [], dietType } =
    req.body as {
      ingredients?: string;
      barcode?: string;
      productName?: string;
      userAllergens?: string[];
      dietType?: string;
    };

  if (!ingredients || ingredients.trim().length === 0) {
    res.status(400).json({ error: "ingredients is required" });
    return;
  }

  const allergenSection =
    userAllergens.length > 0
      ? `\nUser Allergens to check: ${userAllergens.join(", ")}`
      : "";

  const dietSection =
    dietType && dietType !== "none"
      ? `\nUser Diet Type: ${dietType}`
      : "";

  const productSection = productName
    ? `\nProduct Name: ${productName}`
    : "";

  const prompt = `You are a food health expert analyzing packaged food ingredients for consumers.

Ingredients to analyze: "${ingredients.trim()}"${productSection}${allergenSection}${dietSection}

Analyze each ingredient for its health impact and provide a comprehensive assessment.

Respond with ONLY a valid JSON object in this exact structure, no other text:
{
  "healthScore": <number 1.0-10.0>,
  "productName": "<inferred or provided product name, be specific>",
  "ingredients": [
    {
      "name": "<ingredient name, cleaned up>",
      "impact": "<Beneficial|Harmful|Neutral>",
      "reason": "<1-2 sentence explanation of health impact>"
    }
  ],
  "comment": "<2-3 sentence overall assessment of the product's health profile, mention key concerns or benefits>",
  "alternatives": ["<specific healthier product or category alternative 1>", "<alternative 2>"],
  "allergenWarning": <true if any user allergens found, false otherwise>,
  "matchedAllergens": ["<allergen name found in ingredients>"]
}

Health score guide:
- 8-10: Excellent - whole foods, minimal processing, no harmful additives
- 6-7.9: Good - moderately healthy, minor processing
- 4-5.9: Fair - some concerning ingredients but not excessive
- 2-3.9: Poor - many additives, high sugar/sodium, heavily processed
- 1-1.9: Very Poor - extremely unhealthy, high in harmful additives

List ALL identifiable ingredients. Be thorough in the analysis.`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      max_completion_tokens: 2048,
      messages: [{ role: "user", content: prompt }],
    });

    const content = response.choices[0]?.message?.content ?? "{}";
    const cleaned = content.replace(/```json\n?|\n?```/g, "").trim();
    const result = JSON.parse(cleaned);

    res.json(result);
  } catch (error) {
    req.log.error({ error }, "Error analyzing ingredients");
    res.status(500).json({ error: "Failed to analyze ingredients" });
  }
});

export default router;
