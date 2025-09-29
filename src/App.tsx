import React, { useState, useRef, useEffect } from 'react'
import ChatMessage from './components/ChatMessage'
import ChatInput from './components/ChatInput'
import TypingIndicator from './components/TypingIndicator'
import { Message, FinancialMemory, FinancialProfile } from './types'
import { getChatResponse, processFinancialData, updateFinancialProfile } from './utils/financialAdvisor'

function App() {
  // Load messages from localStorage on app start
  const loadMessagesFromStorage = (): Message[] => {
    try {
      const stored = localStorage.getItem('chatgpt-messages')
      if (stored) {
        const parsed = JSON.parse(stored)
        return parsed.map((msg: any) => ({
          ...msg,
          timestamp: new Date(msg.timestamp)
        }))
      }
    } catch (error) {
      console.error('Error loading messages:', error)
    }
    
    // Return default welcome message if no stored messages
    return [{
      id: '1',
      content: 'Hello! I\'m your AI financial advisor. I can help you with financial planning, budgeting, and answering questions about your financial goals. Tell me about your income, expenses, or any financial goals you have!',
      role: 'bot',
      timestamp: new Date()
    }]
  }

  // Load financial profile from localStorage
  const loadFinancialProfileFromStorage = (): FinancialProfile | null => {
    try {
      const stored = localStorage.getItem('financial-profile')
      if (stored) {
        const parsed = JSON.parse(stored)
        return {
          ...parsed,
          lastUpdated: new Date(parsed.lastUpdated)
        }
      }
    } catch (error) {
      console.error('Error loading financial profile:', error)
    }
    return null
  }

  const [messages, setMessages] = useState<Message[]>(loadMessagesFromStorage)
  const [financialProfile, setFinancialProfile] = useState<FinancialProfile | null>(loadFinancialProfileFromStorage)
  const [isTyping, setIsTyping] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSendMessage = async (content: string) => {
    if (!content.trim()) return

    const userMessage: Message = {
      id: Date.now().toString(),
      content: content.trim(),
      role: 'user',
      timestamp: new Date()
    }

    const newMessages = [...messages, userMessage]
    updateMessages(newMessages)
    setIsTyping(true)

    try {
      // First API call - Get chat response AND identify financial info
      const chatResult = await getChatResponse(
        content,
        financialProfile,
        messages,
        import.meta.env.VITE_OPENAI_API_KEY
      )
      
      // Create bot message from chat part only
      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: chatResult.response,  // Just the chat part
        role: 'bot',
        timestamp: new Date()
      }

      // Update messages
      updateMessages([...newMessages, botMessage])

      // If financial data was identified, process it silently
      if (chatResult.financialData) {
        const processedData = await processFinancialData(
          chatResult.financialData,
          financialProfile,
          import.meta.env.VITE_OPENAI_API_KEY
        )

        if (processedData) {
          const updatedProfile = updateFinancialProfile(
            financialProfile,
            processedData,
            processedData.action,
            processedData.updateId
          )
          setFinancialProfile(updatedProfile)
          saveFinancialProfileToStorage(updatedProfile)
        }
      }
    } catch (error) {
      console.error('Error:', error)
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: 'Sorry, I encountered an error. Please try again.',
        role: 'bot',
        timestamp: new Date()
      }
      updateMessages([...newMessages, errorMessage])
    } finally {
      setIsTyping(false)
    }
  }

  // Save messages to localStorage
  const saveMessagesToStorage = (newMessages: Message[]) => {
    try {
      localStorage.setItem('chatgpt-messages', JSON.stringify(newMessages))
    } catch (error) {
      console.error('Error saving messages:', error)
    }
  }

  // Save financial profile to localStorage
  const saveFinancialProfileToStorage = (profile: FinancialProfile | null) => {
    try {
      if (profile) {
        localStorage.setItem('financial-profile', JSON.stringify(profile))
      }
    } catch (error) {
      console.error('Error saving financial profile:', error)
    }
  }

  // Update messages and save to localStorage
  const updateMessages = (newMessages: Message[]) => {
    setMessages(newMessages)
    saveMessagesToStorage(newMessages)
  }

  const resetConversation = () => {
    const defaultMessage = {
      id: '1',
      content: 'Hello! I\'m your AI financial advisor. I can help you with financial planning, budgeting, and answering questions about your financial goals. Tell me about your income, expenses, or any financial goals you have!',
      role: 'bot' as const,
      timestamp: new Date()
    }
    updateMessages([defaultMessage])
  }

  const clearAllData = () => {
    localStorage.removeItem('chatgpt-messages')
    localStorage.removeItem('financial-profile')
    resetConversation()
    setFinancialProfile(null)
  }

  const clearFinancialData = () => {
    localStorage.removeItem('financial-profile')
    setFinancialProfile(null)
  }

  return (
    <div className="chat-container">
      <div className="chat-header">
        <div>💰 Financial Advisor AI</div>
        <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
          <button 
            onClick={resetConversation}
            style={{
              background: 'rgba(255,255,255,0.2)',
              border: 'none',
              color: 'white',
              padding: '8px 16px',
              borderRadius: '20px',
              cursor: 'pointer',
              fontSize: '0.9rem'
            }}
          >
            🗑️ New Chat
          </button>
          <button 
            onClick={clearFinancialData}
            style={{
              background: 'rgba(255,255,255,0.2)',
              border: 'none',
              color: 'white',
              padding: '8px 16px',
              borderRadius: '20px',
              cursor: 'pointer',
              fontSize: '0.9rem'
            }}
          >
            💾 Reset Financial Data
          </button>
          <button 
            onClick={clearAllData}
            style={{
              background: 'rgba(255,0,0,0.2)',
              border: 'none',
              color: 'white',
              padding: '8px 16px',
              borderRadius: '20px',
              cursor: 'pointer',
              fontSize: '0.9rem'
            }}
          >
            🗑️ Clear All Data
          </button>
        </div>
      </div>
      
      <div className="chat-messages">
        {messages.map((message) => (
          <ChatMessage key={message.id} message={message} />
        ))}
        
        {isTyping && <TypingIndicator />}
        
        <div ref={messagesEndRef} />
      </div>
      
      <ChatInput onSendMessage={handleSendMessage} disabled={isTyping} />
    </div>
  )
}

export default App