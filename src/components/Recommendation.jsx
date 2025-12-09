import React, { useState } from 'react';
import { characterLists } from '../data/recommendedChars';
import DebounceButton from './DebounceButton';

const Recommendation = ({ onSelect, selectedChar }) => {
  const [selectedLevel, setSelectedLevel] = useState('preschool');
  const [showAll, setShowAll] = useState(false);

  const currentList = characterLists[selectedLevel];
  // Filter out any whitespace or empty strings
  const charsArray = currentList.chars.split('').filter(c => c.trim() !== '');
  
  // Show random 10 or all
  const displayChars = showAll ? charsArray : charsArray.slice(0, 12);

  return (
    <div className="recommendation-card card" style={{ textAlign: 'left', marginTop: '30px' }}>
      <h3 style={{ color: '#2C3E50', marginBottom: '15px' }}>每日推荐 📅</h3>
      
      <div style={{ marginBottom: '20px', display: 'flex', gap: '10px', overflowX: 'auto', paddingBottom: '5px' }}>
        {Object.entries(characterLists).map(([key, data]) => (
          <DebounceButton
            key={key}
            onClick={() => {
                setSelectedLevel(key);
                setShowAll(false);
            }}
            style={{
              background: selectedLevel === key ? '#FF6B6B' : '#eee',
              color: selectedLevel === key ? '#fff' : '#666',
              border: 'none',
              padding: '8px 15px',
              borderRadius: '20px',
              whiteSpace: 'nowrap',
              fontSize: '0.9rem',
              fontWeight: 'bold'
            }}
          >
            {data.label}
          </DebounceButton>
        ))}
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
        {displayChars.map((char, index) => {
          const isSelected = char === selectedChar;
          return (
            <DebounceButton
              key={`${char}-${index}`}
              onClick={() => onSelect(char)}
              style={{
                background: isSelected ? '#4ECDC4' : '#E0F7FA',
                border: isSelected ? '2px solid #2C3E50' : 'none',
                borderRadius: '10px',
                width: '40px',
                height: '40px',
                fontSize: '1.2rem',
                color: isSelected ? '#fff' : '#006064',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 'bold',
                transform: isSelected ? 'scale(1.1)' : 'scale(1)',
                boxShadow: isSelected ? '0 4px 8px rgba(0,0,0,0.2)' : 'none'
              }}
            >
              {char}
            </DebounceButton>
          );
        })}
        
        {!showAll && charsArray.length > 12 && (
            <DebounceButton
                onClick={() => setShowAll(true)}
                style={{
                    background: '#eee',
                    border: 'none',
                    borderRadius: '10px',
                    padding: '0 15px',
                    height: '40px',
                    fontSize: '0.9rem',
                    color: '#666',
                    cursor: 'pointer'
                }}
            >
                查看更多...
            </DebounceButton>
        )}
      </div>
    </div>
  );
};

export default Recommendation;
