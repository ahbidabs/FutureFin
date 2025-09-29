import React, { useState } from 'react'
import { FinancialMemoryItem, FinancialProfile } from '../types'

interface MemoryBankProps {
  memories: FinancialMemoryItem[]
  profile: FinancialProfile | null
  onClearMemories: () => void
  onDeleteMemory: (id: string) => void
}

const MemoryBank: React.FC<MemoryBankProps> = ({ 
  memories, 
  profile, 
  onClearMemories, 
  onDeleteMemory 
}) => {
  const [isExpanded, setIsExpanded] = useState(false)
  const [filterCategory, setFilterCategory] = useState<string>('all')

  const categories = ['all', 'income', 'expense', 'savings', 'debt', 'goal', 'asset']
  
  const filteredMemories = filterCategory === 'all' 
    ? memories 
    : memories.filter(memory => memory.category === filterCategory)

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'income': return '💰'
      case 'expense': return '💸'
      case 'savings': return '🏦'
      case 'debt': return '💳'
      case 'goal': return '🎯'
      case 'asset': return '📈'
      default: return '📊'
    }
  }

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'income': return '#10b981'  // green
      case 'expense': return '#ef4444'  // red
      case 'savings': return '#3b82f6'  // blue
      case 'debt': return '#f59e0b'     // amber
      case 'goal': return '#8b5cf6'     // purple
      case 'asset': return '#06b6d4'    // cyan
      default: return '#6b7280'         // gray
    }
  }

  const formatValue = (key: string, value: string, frequency?: string) => {
    let formattedValue = value.startsWith('$') ? value : `$${value}`
    if (frequency) {
      formattedValue += ` per ${frequency}`
    }
    return formattedValue
  }

  const formatFrequency = (frequency?: string) => {
    if (!frequency) return ''
    return ` (${frequency})`
  }

  if (memories.length === 0) {
    return (
      <div className="memory-bank">
        <div 
          className="memory-bank-header"
          style={{ cursor: 'pointer' }}
        >
          <span>💰 Financial Profile (No data yet)</span>
        </div>
      </div>
    )
  }

  return (
    <div className="memory-bank">
      <div 
        className="memory-bank-header"
        onClick={() => setIsExpanded(!isExpanded)}
        style={{ cursor: 'pointer' }}
      >
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <span>💰 Financial Profile ({memories.length} items)</span>
          {profile && (
            <span style={{ 
              fontSize: '0.8rem', 
              opacity: 0.8,
              marginTop: '4px' 
            }}>
              Last updated: {profile.lastUpdated.toLocaleDateString()}
            </span>
          )}
        </div>
        <span style={{ fontSize: '1.2rem' }}>
          {isExpanded ? '▼' : '▶'}
        </span>
      </div>
      
      {isExpanded && (
        <div className="memory-bank-content">
          <div className="memory-controls">
            <select 
              value={filterCategory} 
              onChange={(e) => setFilterCategory(e.target.value)}
              style={{
                padding: '8px',
                borderRadius: '8px',
                border: '1px solid #e5e7eb',
                marginRight: '10px'
              }}
            >
              {categories.map(cat => (
                <option key={cat} value={cat}>
                  {cat === 'all' ? 'All Categories' : cat.charAt(0).toUpperCase() + cat.slice(1)}
                </option>
              ))}
            </select>
            
            <button
              onClick={onClearMemories}
              style={{
                background: '#ef4444',
                color: 'white',
                border: 'none',
                padding: '8px 16px',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '0.9rem'
              }}
            >
              🗑️ Clear Financial Data
            </button>
          </div>
          
          <div className="memory-items">
            {filteredMemories.map(memory => (
              <div 
                key={memory.id} 
                className="memory-item"
                style={{
                  border: `2px solid ${getCategoryColor(memory.category)}`,
                  borderRadius: '12px',
                  padding: '12px',
                  margin: '8px 0',
                  background: `${getCategoryColor(memory.category)}10`
                }}
              >
                <div className="memory-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '1.2rem' }}>
                      {getCategoryIcon(memory.category)}
                    </span>
                    <span style={{ 
                      fontWeight: 'bold', 
                      color: getCategoryColor(memory.category),
                      textTransform: 'capitalize'
                    }}>
                      {memory.key.replace('_', ' ')}{formatFrequency(memory.frequency)}
                    </span>
                  </div>
                  <button
                    onClick={() => onDeleteMemory(memory.id)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#ef4444',
                      cursor: 'pointer',
                      fontSize: '1.1rem',
                      padding: '4px'
                    }}
                  >
                    ✕
                  </button>
                </div>
                
                <div className="memory-value" style={{ 
                  fontSize: '1.1rem', 
                  marginTop: '8px',
                  fontWeight: '500'
                }}>
                  {formatValue(memory.key, memory.value, memory.frequency)}
                </div>
                
                {memory.metadata?.clarificationNeeded && (
                  <div style={{
                    fontSize: '0.9rem',
                    color: '#f59e0b',
                    marginTop: '8px',
                    fontStyle: 'italic'
                  }}>
                    ❓ {memory.metadata.clarificationQuestion}
                  </div>
                )}
                
                <div className="memory-meta" style={{ 
                  fontSize: '0.8rem', 
                  color: '#6b7280',
                  marginTop: '8px',
                  display: 'flex',
                  justifyContent: 'space-between'
                }}>
                  <span>Confidence: {Math.round(memory.confidence * 100)}%</span>
                  <span>{memory.timestamp.toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default MemoryBank