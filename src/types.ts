export interface Message {
  id: string
  content: string
  role: 'user' | 'bot'
  timestamp: Date
}

export interface ChatInputProps {
  onSendMessage: (message: string) => void
  disabled?: boolean
}

export interface ChatMessageProps {
  message: Message
}

export interface TypingIndicatorProps {}

// Simple financial memory with just the essential info
export interface FinancialMemory {
  category: 'income' | 'expense' | 'debt' | 'asset'
  source: string
  frequency: 'yearly' | 'monthly' | 'one_time'
  amount: number
}

// Profile just stores the memories organized by category
export interface FinancialProfile {
  income: FinancialMemory[]
  expense: FinancialMemory[]
  debt: FinancialMemory[]
  asset: FinancialMemory[]
  lastUpdated: Date
}