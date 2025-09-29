import React from 'react'
import { TypingIndicatorProps } from '../types'

const TypingIndicator: React.FC<TypingIndicatorProps> = () => {
  return (
    <div className="typing-indicator">
      <div className="typing-dot"></div>
      <div className="typing-dot"></div>
      <div className="typing-dot"></div>
    </div>
  )
}

export default TypingIndicator





