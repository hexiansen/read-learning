import React from 'react';
import DebounceButton from './DebounceButton';

const History = ({ history, onSelect, onClear }) => {
  if (!history || history.length === 0) return null;

  return (
    <div className="history-container" style={{ marginTop: '30px', textAlign: 'left' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
        <h3 style={{ color: '#2C3E50', margin: 0 }}>学习足迹 👣</h3>
        <DebounceButton
          onClick={onClear}
          style={{
            background: 'transparent',
            border: 'none',
            color: '#999',
            fontSize: '0.9rem',
            cursor: 'pointer',
            textDecoration: 'underline'
          }}
        >
          清空
        </DebounceButton>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
        {history.map((char, index) => (
          <DebounceButton
            key={`${char}-${index}`}
            onClick={() => onSelect(char)}
            style={{
              background: '#fff',
              border: '2px solid #4ECDC4',
              borderRadius: '12px',
              padding: '8px 16px',
              fontSize: '1.2rem',
              color: '#2C3E50',
              cursor: 'pointer',
              transition: 'all 0.2s',
              boxShadow: '0 2px 5px rgba(0,0,0,0.05)'
            }}
          >
            {char}
          </DebounceButton>
        ))}
      </div>
    </div>
  );
};

export default History;
