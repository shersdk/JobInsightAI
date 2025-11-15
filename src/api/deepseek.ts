// DeepSeek API Integration for JobInsightAI
const DEEPSEEK_API_KEY = "sk-c5b6bc6fdfe34b8aa1da9801479b474b";
const DEEPSEEK_API_URL = "https://api.deepseek.com/v1/chat/completions";

export interface RedFlag {
  category: string;
  severity: "Low" | "Medium" | "High" | "Critical";
  description: string;
  explanation: string;
}

export interface AnalysisResult {
  redFlags: RedFlag[];
  severityScore: number;
  summary: string;
}

// Test DeepSeek API connection
export async function testDeepSeekConnection(): Promise<boolean> {
  try {
    console.log("Testing DeepSeek API connection...");

    const response = await fetch(DEEPSEEK_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${DEEPSEEK_API_KEY}`,
      },
      body: JSON.stringify({
        model: "deepseek-chat",
        messages: [
          {
            role: "user",
            content: "Say 'API Connected' if you receive this message.",
          },
        ],
        max_tokens: 50,
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    console.log("DeepSeek API connection successful!");
    console.log("Response:", data.choices[0].message.content);
    return true;
  } catch (error) {
    console.error("DeepSeek API connection failed:", error);
    return false;
  }
}

// Analyze job posting for red flags
export async function analyzeJobPosting(
  jobText: string
): Promise<AnalysisResult | null> {
  try {
    console.log("Analyzing job posting with DeepSeek AI...");

    const prompt = `Analyze this job posting for red flags. Return ONLY a valid JSON object with no markdown formatting, no code blocks, no additional text.

Job Posting:
${jobText}

Return this exact JSON structure:
{
  "redFlags": [
    {"category": "Scam Indicators", "severity": "High", "description": "brief issue", "explanation": "why concerning"}
  ],
  "severityScore": 7,
  "summary": "brief summary"
}

Categories: Scam Indicators, Salary Issues, Work-Life Balance, Unrealistic Requirements
Severity levels: Low, Medium, High, Critical

IMPORTANT: Return ONLY the JSON object, nothing else.`;

    const response = await fetch(DEEPSEEK_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${DEEPSEEK_API_KEY}`,
      },
      body: JSON.stringify({
        model: "deepseek-chat",
        messages: [
          {
            role: "system",
            content:
              "You are a job posting analyzer. Always respond with valid JSON only.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        max_tokens: 2000,
        temperature: 0.7,
        response_format: { type: "json_object" },
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`API error: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    const aiResponse = data.choices[0].message.content;

    console.log("Raw AI Response:", aiResponse);

    // Clean the response
    let cleanedResponse = aiResponse.trim();

    // Remove markdown code blocks (```json ... ``` or ``` ... ```)
    cleanedResponse = cleanedResponse.replace(/```json\s*/g, "");
    cleanedResponse = cleanedResponse.replace(/```\s*/g, "");
    cleanedResponse = cleanedResponse.trim();

    // Parse JSON response
    const result: AnalysisResult = JSON.parse(cleanedResponse);

    console.log("Analysis complete:", result);
    return result;
  } catch (error) {
    console.error("Job analysis failed:", error);
    if (error instanceof SyntaxError) {
      console.error("JSON parsing failed - API response may not be valid JSON");
    }
    return null;
  }
}

// Simple test function with sample job posting
export async function testJobAnalysis(): Promise<AnalysisResult | null> {
  const sampleJobPosting = `
    Sales Representative - Unlimited Earning Potential!
    
    Are you ready to earn $10,000+ per month from home? Join our team today!
    
    Requirements:
    - Must purchase starter kit ($299)
    - Available 24/7 including weekends
    - Must recruit 5 friends to join
    - Entry level position requiring 10 years of sales experience
    
    Compensation:
    - Commission based (no base salary)
    - Earn up to $500 per sale (must meet monthly quota of 100 sales)
    
    This is a great opportunity to be your own boss!
  `;

  return await analyzeJobPosting(sampleJobPosting);
}
