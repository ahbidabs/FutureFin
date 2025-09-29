import { FinancialMemory, FinancialProfile, Message } from '../types'

interface ChatResponse {
  response: string
  financialData: {
    category?: 'income' | 'expense' | 'debt' | 'asset'
    source?: string
    frequency?: 'yearly' | 'monthly' | 'one_time'
    amount?: number
  } | null
}

// First API call - Chat with user AND identify financial info
export async function getChatResponse(
  message: string,
  currentProfile: FinancialProfile | null,
  previousMessages: Message[],
  apiKey: string
): Promise<ChatResponse> {
  try {
    const systemPrompt = `You are a financial advisor chatbot. Your job is to:
1. Have a natural conversation with the user
2. Answer their questions
3. When they mention financial information, ask follow-up questions to get:
   - Category (income, expense, debt, asset)
   - Source (job, car, rent, etc.)
   - Frequency (yearly, monthly, one_time)
   - Amount

4. ALWAYS return your response in this format:
---
[Your conversational response here]

FINANCIAL_DATA: {
  "category": "income|expense|debt|asset" (if mentioned),
  "source": "what it's from" (if mentioned),
  "frequency": "yearly|monthly|one_time" (if mentioned),
  "amount": number (if mentioned)
}

Examples:

User: "I make 50k"
Response:
Is this income yearly or monthly? And what's the source - is it from your main job, a side hustle, or something else?

FINANCIAL_DATA: {
  "category": "income",
  "amount": 50000
}

User: "it's yearly from my job"
Response:
Got it! I've noted your yearly job income of $50,000. Is there anything else you'd like to share about your financial situation?

FINANCIAL_DATA: {
  "category": "income",
  "source": "job",
  "frequency": "yearly",
  "amount": 50000
}

User: "My car payment is 400 monthly"
Response:
I've recorded your monthly car payment of $400. This helps me understand your expenses. What other regular expenses do you have?

FINANCIAL_DATA: {
  "category": "expense",
  "source": "car",
  "frequency": "monthly",
  "amount": 400
}

User: "How much should I save?"
Response:
To help you with savings recommendations, I'll need to understand your full financial picture. Could you tell me about your monthly income and expenses?

FINANCIAL_DATA: null

Current Financial Profile:
${JSON.stringify(currentProfile, null, 2)}

Remember:
- Be conversational and friendly
- Ask for missing financial information
- Always include FINANCIAL_DATA section
- Use null for FINANCIAL_DATA if no financial info mentioned`

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-3.5-turbo",
        messages: [
          { role: "system", content: systemPrompt },
          ...previousMessages.map(msg => ({
            role: msg.role === 'user' ? 'user' : 'assistant',
            content: msg.content
          })),
          { role: "user", content: message }
        ],
        temperature: 0.7,
        max_tokens: 1000,
      }),
    })

    if (!response.ok) {
      throw new Error('Failed to get chat response')
    }

    const data = await response.json()
    const aiMessage = data.choices[0]?.message?.content || ''

    // Split response into chat and financial data
    const parts = aiMessage.split('\n\nFINANCIAL_DATA: ')
    const chatResponse = parts[0]
    const financialData = parts[1] ? JSON.parse(parts[1]) : null

    return {
      response: chatResponse,
      financialData
    }
  } catch (error) {
    console.error('Error in getChatResponse:', error)
    throw error
  }
}

// Second API call - Silent database processing
export async function processFinancialData(
  data: NonNullable<ChatResponse['financialData']>,
  currentProfile: FinancialProfile | null,
  apiKey: string
): Promise<FinancialMemory | null> {
  try {
    const systemPrompt = `Your job is to process this financial data and decide if it should update existing records or be added as new.

Current Profile:
${JSON.stringify(currentProfile, null, 2)}

New Data:
${JSON.stringify(data, null, 2)}

Return ONLY a JSON object in this format:
{
  "action": "update" or "add",
  "category": "income|expense|debt|asset",
  "source": "specific source",
  "frequency": "yearly|monthly|one_time",
  "amount": number,
  "updateId": "id of entry to update" (only if action is "update")
}

Example decisions:
1. If same category/source/frequency as existing entry → update
2. If similar amount but more details → update
3. If clearly different source/frequency → add new
4. If unsure → add new

Do not include any explanation, ONLY the JSON object.`

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-3.5-turbo",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: "Process this data" }
        ],
        temperature: 0.1,
        max_tokens: 500,
      }),
    })

    if (!response.ok) {
      throw new Error('Failed to process financial data')
    }

    const result = await response.json()
    return JSON.parse(result.choices[0]?.message?.content || 'null')
  } catch (error) {
    console.error('Error in processFinancialData:', error)
    return null
  }
}

export function updateFinancialProfile(
  currentProfile: FinancialProfile | null,
  data: FinancialMemory,
  action: 'update' | 'add',
  updateId?: string
): FinancialProfile {
  // Start with current profile or create new one
  const profile: FinancialProfile = currentProfile || {
    income: [],
    expense: [],
    debt: [],
    asset: [],
    lastUpdated: new Date()
  }

  if (action === 'update' && updateId) {
    // Update existing entry
    const categoryArray = profile[data.category]
    const index = categoryArray.findIndex(item => item.id === updateId)
    if (index !== -1) {
      categoryArray[index] = {
        ...categoryArray[index],
        ...data,
        lastUpdated: new Date()
      }
    }
  } else {
    // Add as new entry
    profile[data.category].push({
      ...data,
      id: Date.now().toString(),
      lastUpdated: new Date()
    })
  }

  profile.lastUpdated = new Date()
  return profile
}