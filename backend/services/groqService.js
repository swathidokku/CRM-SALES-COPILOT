const Groq = require("groq-sdk");

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

const analyzeLead = async (leadData) => {

  const prompt = `
You are an expert CRM sales analyst.

Analyze the following lead:

Name: ${leadData.name}
Company: ${leadData.company}
Industry: ${leadData.industry}
Budget: ${leadData.budget}
Status: ${leadData.status}
Notes: ${leadData.notes}

Rules:
1. Return ONLY valid JSON.
2. Do not include markdown.
3. Do not include explanations outside JSON.
4. leadScore must be a number between 0 and 100.
5. priority must be Low, Medium, or High.

Output format:

{
  "leadScore": 85,
  "priority": "High",
  "strengths": [
    "High budget",
    "Enterprise company"
  ],
  "risks": [
    "No meeting scheduled"
  ],
  "nextAction": "Schedule a product demo within 3 days"
}
`;

  const completion = await groq.chat.completions.create({
    messages: [
      {
        role: "user",
        content: prompt
      }
    ],
    model: "llama-3.3-70b-versatile"
  });

 const response =
  completion.choices[0].message.content;

return JSON.parse(response);
};
const generateFollowupEmail = async (leadData) => {

  const prompt = `
You are a professional B2B sales executive.

Generate a professional follow-up email.

Lead Name: ${leadData.name}
Company: ${leadData.company}
Industry: ${leadData.industry}
Status: ${leadData.status}
Notes: ${leadData.notes}

Return:

Subject:
Email Body:
`;

  const completion =
    await groq.chat.completions.create({
      messages: [
        {
          role: "user",
          content: prompt
        }
      ],
      model: "llama-3.3-70b-versatile"
    });

  return completion.choices[0].message.content;
};
const analyzeDealHealth = async (leadData) => {

  const prompt = `
You are an expert CRM sales manager.

Analyze this deal.

Return ONLY valid JSON.

Do NOT use markdown.
Do NOT use code blocks.
Do NOT explain anything.

Output format:

{
  "dealHealth": 60,
  "status": "Healthy",

  "positiveSignals": [
    {
      "signal": "Budget Available",
      "description": "Lead has allocated budget"
    }
  ],

  "riskSignals": [
    {
      "signal": "No Timeline",
      "description": "Implementation timeline is unclear"
    }
  ],

  "winProbability": 40
}

Rules:

1. dealHealth must be a number between 0 and 100.
2. winProbability must be a number between 0 and 100.
3. positiveSignals MUST be an array of objects.
4. riskSignals MUST be an array of objects.
5. Every object must contain:
   - signal
   - description
6. Return ONLY JSON.

Lead Details:

Name: ${leadData.name}
Company: ${leadData.company}
Industry: ${leadData.industry}
Budget: ${leadData.budget}
Status: ${leadData.status}
Notes: ${leadData.notes}
`;

  const completion = await groq.chat.completions.create({
    messages: [
      {
        role: "user",
        content: prompt
      }
    ],
    model: "llama-3.3-70b-versatile"
  });
const response =
  completion.choices[0].message.content;

const cleanResponse = response
  .replace(/```json/g, "")
  .replace(/```/g, "")
  .trim();

return JSON.parse(cleanResponse);
};
const rescueDeal = async (leadData) => {

  const prompt = `
You are an expert sales strategist.

Analyze this deal and suggest how to recover it.

Lead Details:

Name: ${leadData.name}
Company: ${leadData.company}
Industry: ${leadData.industry}
Budget: ${leadData.budget}
Status: ${leadData.status}
Notes: ${leadData.notes}

Return ONLY valid JSON.

{
  "riskLevel": "",
  "reason": "",
  "recoveryStrategy": [],
  "estimatedRecoveryProbability": 0,
  "recommendedTimeline": ""
}

Rules:
- estimatedRecoveryProbability must be an integer from 0 to 100.
- Do not return markdown.
- Do not return explanations outside JSON.
`;
  
  const completion = await groq.chat.completions.create({
    messages: [
      {
        role: "user",
        content: prompt
      }
    ],
    model: "llama-3.3-70b-versatile"
  });

  const response =
    completion.choices[0].message.content;

  const cleanResponse = response
    .replace(/```json/g, "")
    .replace(/```/g, "")
    .trim();

  return JSON.parse(cleanResponse);
};
const summarizeMeeting = async (notes) => {

  const prompt = `
Summarize this sales meeting.

Return:
1. Key Points
2. Action Items
3. Next Steps

Notes:
${notes}
`;

  const completion =
    await groq.chat.completions.create({
      messages: [
        {
          role: "user",
          content: prompt
        }
      ],
      model: "llama-3.3-70b-versatile"
    });

  return completion.choices[0].message.content;
};
const salesChat = async (
  message,
  leads
) => {

  const prompt = `
You are an expert CRM Sales Copilot.

Current Leads:
${JSON.stringify(leads)}

User Question:
${message}

Give a practical sales-focused answer.
`;

  const completion =
    await groq.chat.completions.create({
      messages: [
        {
          role: "user",
          content: prompt
        }
      ],
      model: "llama-3.3-70b-versatile"
    });

  return completion
    .choices[0]
    .message
    .content;
};
module.exports = {
  analyzeLead,
  generateFollowupEmail,
  analyzeDealHealth,
  rescueDeal,
  summarizeMeeting,
  salesChat
};