import React, { useState, useEffect } from 'react';
import cnchar from 'cnchar';
import 'cnchar-order';
import 'cnchar-radical';
import 'cnchar-words';
import DebounceButton from './DebounceButton';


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
          pinyins = pinyins ? [pinyins] : [];
      }
      
      // Get Radical
      let radicalResult = cnchar.radical(character);
      let radical = '';
      if (typeof radicalResult === 'object' && radicalResult !== null) {
          if (radicalResult.radical) {
              radical = radicalResult.radical;
          } else if (Array.isArray(radicalResult) && radicalResult.length > 0 && radicalResult[0].radical) {
              radical = radicalResult[0].radical;
          } else {
             radical = ''; 
          }
      } else {
          radical = radicalResult || '';
      }

      // Get Stroke Count
      const strokeCount = cnchar.stroke(character);
      
      // Get Words
      const allWords = cnchar.words(character, 'array');
      
      // Group words by pronunciation and separate idioms
      const wordsByPinyin = {};
      const idiomsByPinyin = {};

      pinyins.forEach(p => {
        wordsByPinyin[p] = [];
        idiomsByPinyin[p] = [];
      });

      if (Array.isArray(allWords) && allWords.length > 0) {
        // Check more words to find idioms
        const wordsToCheck = allWords.slice(0, 50);
        
        wordsToCheck.forEach(word => {
          const index = word.indexOf(character);
          if (index === -1) return;

          const wordPinyins = cnchar.spell(word, 'array', 'tone');
          if (Array.isArray(wordPinyins) && wordPinyins[index]) {
            const charPinyinInWord = wordPinyins[index];
            
            let targetPinyin = null;
            if (wordsByPinyin[charPinyinInWord]) {
                targetPinyin = charPinyinInWord;
            } else {
                const match = pinyins.find(p => p === charPinyinInWord);
                if (match) targetPinyin = match;
                else if (pinyins.length > 0) targetPinyin = pinyins[0];
            }

            if (targetPinyin) {
                if (word.length === 4) {
                    idiomsByPinyin[targetPinyin].push(word);
                } else {
                    wordsByPinyin[targetPinyin].push(word);
                }
            }
          }
        });
      }

      setInfo({
        pinyins,
        radical,
        strokeCount,
        wordsByPinyin,
        idiomsByPinyin
      });
    } catch (error) {
      console.error("Error processing character info:", error);
      setInfo({
        pinyins: [],
        radical: '',
        strokeCount: 0,
        wordsByPinyin: {},
        idiomsByPinyin: {}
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
        <DebounceButton 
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
        </DebounceButton>
      </div>

      <div style={{ marginBottom: '10px', display: 'flex', gap: '20px' }}>
        <div>
            <strong style={{ color: '#FF6B6B' }}>部首: </strong>
            <span style={{ fontSize: '1.2rem' }}>{info.radical}</span>
        </div>
        <div>
            <strong style={{ color: '#FF6B6B' }}>笔画: </strong>
            <span style={{ fontSize: '1.2rem' }}>{info.strokeCount}</span>
        </div>
      </div>

      <div style={{ marginTop: '20px' }}>
        {info.pinyins.map((pinyin, idx) => (
          <div key={pinyin} style={{ marginBottom: '15px', paddingBottom: '10px', borderBottom: idx < info.pinyins.length - 1 ? '1px dashed #eee' : 'none' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '1.4rem', color: '#2C3E50', fontWeight: 'bold' }}>{pinyin}</span>
                <DebounceButton 
                  onClick={() => playSound(character)} 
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
                </DebounceButton>
            </div>
            
            <div style={{ marginTop: '10px' }}>
                <div style={{ fontSize: '0.9rem', color: '#888', marginBottom: '5px' }}>常用词:</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                {info.wordsByPinyin[pinyin] && info.wordsByPinyin[pinyin].length > 0 ? (
                    info.wordsByPinyin[pinyin].slice(0, 6).map((word, index) => (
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
                    <span style={{ color: '#999', fontSize: '0.9rem' }}>暂无</span>
                )}
                </div>
            </div>

            {info.idiomsByPinyin[pinyin] && info.idiomsByPinyin[pinyin].length > 0 && (
                <div style={{ marginTop: '10px' }}>
                    <div style={{ fontSize: '0.9rem', color: '#888', marginBottom: '5px' }}>成语:</div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                        {info.idiomsByPinyin[pinyin].slice(0, 4).map((word, index) => (
                        <span 
                            key={index} 
                            style={{ 
                            background: '#FFD3B6', 
                            padding: '5px 10px', 
                            borderRadius: '10px',
                            color: '#2C3E50',
                            fontSize: '1rem'
                            }}
                        >
                            {word}
                        </span>
                        ))}
                    </div>
                </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default WordInfo;
