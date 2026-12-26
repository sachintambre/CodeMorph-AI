const OpenAI = require("openai");

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || "not-configured",
});

const generateAIResponse = async (systemPrompt, userPrompt) => {
  if (!process.env.OPENAI_API_KEY) {
    const error = new Error("AI_SERVICE_UNAVAILABLE");
    error.code = "AI_SERVICE_UNAVAILABLE";
    throw error;
  }

  try {
    const response = await openai.responses.create({
      model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
      input: [
        {
          role: "system",
          content: systemPrompt,
        },
        {
          role: "user",
          content: userPrompt,
        },
      ],
    });

    return response.output_text;
  } catch (error) {
    if (error.status === 429) {
      const serviceError = new Error("AI_QUOTA_EXCEEDED");
      serviceError.code = "AI_QUOTA_EXCEEDED";
      throw serviceError;
    }

    throw error;
  }
};

const analyzeWithAI = async (code, language) => {
  const systemPrompt = `
You are an expert software engineer and code reviewer.

Analyze the supplied source code carefully.

Return a valid JSON object with these fields:
{
  "summary": "Short explanation of the code",
  "strengths": ["Strength 1"],
  "issues": [
    {
      "severity": "low, medium, or high",
      "title": "Issue title",
      "description": "Issue explanation",
      "suggestion": "How to fix it"
    }
  ],
  "improvements": ["Improvement suggestion"],
  "complexity": {
    "time": "Estimated time complexity or unknown",
    "space": "Estimated space complexity or unknown"
  }
}

Do not assume code is AI-generated.
Only report issues supported by the supplied code.
If information is insufficient, say so.
Return JSON only.
`;

  const result = await generateAIResponse(
    systemPrompt,
    `Language: ${language}\n\nSource code:\n${code}`,
  );

  return JSON.parse(result);
};

const humanizeWithAI = async (code, language, instructions = "") => {
  const systemPrompt = `
You are an expert software engineer specializing in code refactoring.

Improve the supplied code while preserving its original behavior and functionality.

Requirements:
- Use clear, meaningful variable and function names.
- Improve readability and organization.
- Follow modern conventions for the specified language.
- Avoid unnecessary abstractions.
- Preserve existing functionality.
- Do not invent dependencies.
- Do not add explanatory comments unless necessary.
- Return only the complete refactored source code.
`;

  return generateAIResponse(
    systemPrompt,
    `Language: ${language}\n\nAdditional instructions: ${instructions}\n\nSource code:\n${code}`,
  );
};

module.exports = {
  generateAIResponse,
  analyzeWithAI,
  humanizeWithAI,
};
