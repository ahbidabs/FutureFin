import React from 'react'
import { ChatMessageProps } from '../types'

const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }

  return (
    <div className={`message ${message.role}`}>
      <div className="message-avatar">
        {message.role === 'user' ? '👤' : '🤖'}
      </div>
      <div className="message-content">
        <div>{message.content}</div>
        <div style={{ 
          fontSize: '0.75rem', 
          opacity: 0.7, 
          marginTop: '5px',
          textAlign: message.role === 'user' ? 'right' : 'left'
        }}>
          {formatTime(message.timestamp)}
        </div>
      </div>
    </div>
  )
}

export default ChatMessage





