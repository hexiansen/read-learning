import React from 'react';

const History = ({ history, onSelect }) => {
  if (!history || history.length === 0) return null;

  return (
    <div className="history-container" style={{ marginTop: '30px', textAlign: 'left' }}>
      <h3 style={{ color: '#2C3E50', marginBottom: '15px' }}>学习足迹 👣</h3>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
        {history.map((char, index) => (
          <button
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
          </button>
        ))}
      </div>
    </div>
  );
};

export default History;
