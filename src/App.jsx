import React, { useState, useEffect } from 'react';
import VoiceInput from './components/VoiceInput';
import CharacterDisplay from './components/CharacterDisplay';
import WordInfo from './components/WordInfo';
import History from './components/History';
import Recommendation from './components/Recommendation';

function App() {
  const [character, setCharacter] = useState('');
  const [history, setHistory] = useState([]);

  useEffect(() => {
    const savedHistory = localStorage.getItem('hanzi_history');
    if (savedHistory) {
      setHistory(JSON.parse(savedHistory));
    }
  }, []);

  const handleCharacterFound = (char) => {
    console.log('Character found:', char);
    setCharacter(char);
    
    setHistory(prev => {
      // Remove if exists (to move to top) and add to front
      const newHistory = [char, ...prev.filter(c => c !== char)].slice(0, 10); // Keep last 10
      localStorage.setItem('hanzi_history', JSON.stringify(newHistory));
      return newHistory;
    });
  };

  const handleClearHistory = () => {
    if (window.confirm('确定要清空学习记录吗？')) {
      setHistory([]);
      localStorage.removeItem('hanzi_history');
    }
  };

  return (
    <div className="app-container">
      <header style={{ marginBottom: '30px' }}>
        <h1 style={{ 
          color: '#FF6B6B', 
          fontSize: '3rem', 
          textShadow: '2px 2px 0px #FFE66D',
          margin: '20px 0'
        }}>
          汉字小老师
        </h1>
        <p style={{ fontSize: '1.2rem', color: '#666' }}>
          按住麦克风，问我 "汉字的汉怎么写"
        </p>
      </header>

      <main>
        <VoiceInput onCharacterFound={handleCharacterFound} />
        
        {character && (
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', 
            gap: '20px',
            marginTop: '30px'
          }}>
            <CharacterDisplay character={character} />
            <WordInfo character={character} />
          </div>
        )}

        <Recommendation onSelect={handleCharacterFound} selectedChar={character} />

        <History history={history} onSelect={handleCharacterFound} onClear={handleClearHistory} />
      </main>
      
      <footer style={{ marginTop: '50px', color: '#999', fontSize: '0.8rem' }}>
        <p>专为小学生设计的汉字学习工具</p>
      </footer>
    </div>
  );
}

export default App;
