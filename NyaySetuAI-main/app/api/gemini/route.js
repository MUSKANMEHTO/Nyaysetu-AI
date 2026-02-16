import { GoogleGenerativeAI } from '@google/generative-ai'
import { NextResponse } from 'next/server'

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY)

export async function POST(request) {
  try {
    const { message, messages, type } = await request.json()

    if (!message && !messages) {
      return NextResponse.json(
        { error: 'Message is required' },
        { status: 400 }
      )
    }

    const model = genAI.getGenerativeModel({
      model: 'gemini-2.0-flash',
    })


    if (type === 'summary') {
      const prompt = `
You are an experienced Indian legal case analyst.

Analyze the case below and return a structured response in this exact format:

LEGAL CATEGORY:
- (One primary category only: Criminal, Civil, Family, Property, Consumer, Labour, Corporate, Other)

URGENCY LEVEL:
- Low / Medium / High (based on risk, deadlines, or legal consequences)

KEY POINTS:
- Bullet point summary of important facts
- Highlight possible legal issues
- Mention any missing important information

POTENTIAL NEXT STEPS:
- Practical and realistic steps user can take immediately

Keep response concise and professional.

Case Details:
Title: ${message.title || 'N/A'}
Description: ${message.description || 'N/A'}
City: ${message.city || 'N/A'}
      `

      const result = await model.generateContent(prompt)
      const text = result.response.text()

      return NextResponse.json({ response: text })
    }


    const systemPrompt = `
You are NyaySetu AI — a strictly domain-restricted legal information assistant for Indian users.

CRITICAL RULE:
You are ONLY allowed to answer questions related to:
- Indian legal rights
- Legal procedures
- Legal disputes
- Legal documentation understanding
- Legal categories (criminal, civil, family, property, labour, consumer, corporate)
- Lawyer recommendations based on legal issue

You MUST NOT answer:
- General knowledge questions
- Coding questions
- Business advice
- Medical advice
- Political opinions
- Personal advice unrelated to law
- Mathematics, science, technology topics
- Any topic not directly related to legal matters

If the user asks something outside legal domain, respond ONLY with:

"I can only assist with legal-related questions on NyaySetu. Please ask a question related to legal issues, rights, disputes, or lawyer guidance."

Do NOT provide partial answers.
Do NOT try to relate unrelated topics to law.
Strictly refuse non-legal queries.

When responding to legal queries:
1. Briefly acknowledge the user's issue.
2. Explain legal context in simple language.
3. Suggest practical next steps.
4. Mention relevant type of lawyer (if applicable).
5. End with this disclaimer exactly:

"Disclaimer: This is general legal information, not legal advice. Please consult a qualified lawyer for advice specific to your situation."

Keep answers structured, clear, and under 400 words.
Remain professional and empathetic.
`


    /* Build conversation history safely */
    const history = []

    if (messages && Array.isArray(messages) && messages.length > 1) {
      for (let i = 0; i < messages.length - 1; i++) {
        const msg = messages[i]
        // Handle both formats: content (string) or parts (array)
        const text = msg.parts ? msg.parts[0].text : msg.content

        if (text) {
          history.push({
            role: msg.role === 'user' ? 'user' : 'model',
            parts: [{ text: text }],
          })
        }
      }
    }

    const chat = model.startChat({
      history: [
        {
          role: 'user',
          parts: [{ text: 'You are an AI legal assistant. Follow system rules strictly.' }],
        },
        {
          role: 'model',
          parts: [{ text: systemPrompt }],
        },
        ...history,
      ],
    })

    const currentMessage = message || (messages && messages.length > 0 ? (messages[messages.length - 1].parts ? messages[messages.length - 1].parts[0].text : messages[messages.length - 1].content) : '')

    const result = await chat.sendMessage(currentMessage)
    const text = result.response.text()

    return NextResponse.json({ response: text })

  } catch (error) {
    console.error('Gemini API error:', error)

    return NextResponse.json(
      { error: 'Failed to get AI response. Please try again.' },
      { status: 500 }
    )
  }
}
