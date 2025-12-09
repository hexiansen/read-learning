import React, { useState, useEffect } from 'react';
import cnchar from 'cnchar';
import 'cnchar-order';
import 'cnchar-radical';
import 'cnchar-words';


const WordInfo = ({ character }) => {
  const [info, setInfo] = useState(null);

  useEffect(() => {
    if (!character) {
      setInfo(null);
      return;
    }

    try {
      // Get Pinyin (handle polyphones)
      let pinyins = cnchar.spell(character, 'array', 'tone');
      if (!Array.isArray(pinyins)) {
          // If it returns a string or null, convert to array
          pinyins = pinyins ? [pinyins] : [];
      }
      
      // Get Radical
      let radicalResult = cnchar.radical(character);
      let radical = '';
      
      if (typeof radicalResult === 'object' && radicalResult !== null) {
          // Check if it has the 'radical' property as seen in the error
          if (radicalResult.radical) {
              radical = radicalResult.radical;
          } else if (Array.isArray(radicalResult) && radicalResult.length > 0 && radicalResult[0].radical) {
              // Sometimes it might be an array
              radical = radicalResult[0].radical;
          } else {
             // Fallback to JSON string if structure is unknown, or empty
             // But for display we just want the char.
             // If we can't find it, maybe it's not available.
             console.log('Radical result object:', radicalResult);
             radical = ''; 
          }
      } else {
          radical = radicalResult || '';
      }
      
      // Get Words
      const allWords = cnchar.words(character, 'array');
      
      // Group words by pronunciation
      const wordsByPinyin = {};
      pinyins.forEach(p => {
        wordsByPinyin[p] = [];
      });

      if (Array.isArray(allWords) && allWords.length > 0) {
        // Limit to checking first 20 words to avoid performance hit
        const wordsToCheck = allWords.slice(0, 20);
        
        wordsToCheck.forEach(word => {
          // Find index of character
          const index = word.indexOf(character);
          if (index === -1) return;

          // Get pinyin of the word
          const wordPinyins = cnchar.spell(word, 'array', 'tone');
          if (Array.isArray(wordPinyins) && wordPinyins[index]) {
            const charPinyinInWord = wordPinyins[index];
            
            if (wordsByPinyin[charPinyinInWord]) {
              wordsByPinyin[charPinyinInWord].push(word);
            } else {
              const match = pinyins.find(p => p === charPinyinInWord);
              if (match) {
                 wordsByPinyin[match].push(word);
              } else if (pinyins.length > 0) {
                 wordsByPinyin[pinyins[0]].push(word);
              }
            }
          }
        });
      }

      setInfo({
        pinyins,
        radical,
        wordsByPinyin
      });
    } catch (error) {
      console.error("Error processing character info:", error);
      setInfo({
        pinyins: [],
        radical: '',
        wordsByPinyin: {}
      });
    }
  }, [character]);

  const playSound = (text) => {
    if (!text) return;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'zh-CN';
    window.speechSynthesis.speak(utterance);
  };

  if (!character || !info) return null;

  return (
    <div className="word-info-card card" style={{ textAlign: 'left' }}>
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '15px' }}>
        <h2 style={{ margin: 0, marginRight: '20px', fontSize: '2rem' }}>{character}</h2>
        <button 
          onClick={() => playSound(character)}
          style={{
            background: '#4ECDC4',
            color: 'white',
            border: 'none',
            borderRadius: '50%',
            width: '40px',
            height: '40px',
            fontSize: '20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer'
          }}
          title="读出汉字"
        >
          🔊
        </button>
      </div>

      <div style={{ marginBottom: '10px' }}>
        <strong style={{ color: '#FF6B6B' }}>部首: </strong>
        <span style={{ fontSize: '1.2rem' }}>{info.radical}</span>
      </div>

      <div style={{ marginTop: '20px' }}>
        {info.pinyins.map((pinyin, idx) => (
          <div key={pinyin} style={{ marginBottom: '15px', paddingBottom: '10px', borderBottom: idx < info.pinyins.length - 1 ? '1px dashed #eee' : 'none' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '1.4rem', color: '#2C3E50', fontWeight: 'bold' }}>{pinyin}</span>
                <button 
                  onClick={() => playSound(character)} // Ideally we would force the pronunciation, but SpeechSynthesis might not support it easily without SSML.
                  style={{
                    background: '#eee',
                    border: 'none',
                    borderRadius: '50%',
                    width: '24px',
                    height: '24px',
                    fontSize: '12px',
                    cursor: 'pointer'
                  }}
                >
                  🔊
                </button>
            </div>
            
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '5px' }}>
              {info.wordsByPinyin[pinyin] && info.wordsByPinyin[pinyin].length > 0 ? (
                info.wordsByPinyin[pinyin].slice(0, 4).map((word, index) => (
                  <span 
                    key={index} 
                    style={{ 
                      background: '#FFE66D', 
                      padding: '5px 10px', 
                      borderRadius: '10px',
                      color: '#2C3E50',
                      fontSize: '1rem'
                    }}
                  >
                    {word}
                  </span>
                ))
              ) : (
                <span style={{ color: '#999', fontSize: '0.9rem' }}>暂无常用组词</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default WordInfo;
