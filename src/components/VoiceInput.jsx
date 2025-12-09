import React, { useState, useEffect } from 'react';

const VoiceInput = ({ onCharacterFound }) => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('您的浏览器不支持语音识别，请使用Chrome浏览器。');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'zh-CN';
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => {
      setIsListening(true);
      setTranscript('正在听...');
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.onresult = (event) => {
      const last = event.results.length - 1;
      const text = event.results[last][0].transcript;
      setTranscript(text);
      processText(text);
    };

    recognition.onerror = (event) => {
      console.error('Speech recognition error', event.error);
      setIsListening(false);
      setTranscript('听不清楚，请再说一遍');
    };

    window.recognition = recognition;
  }, []);

  const startListening = () => {
    if (window.recognition) {
      window.recognition.start();
    }
  };

  const processText = (text) => {
    // Patterns to match: "汉字的汉", "汉怎么写", "汉字"
    // Heuristic:
    // 1. "X字的X" -> X
    // 2. "X怎么写" -> X
    // 3. "X字" -> X
    // 4. Just "X" -> X (if single char)
    
    let char = '';
    const match1 = text.match(/(.)字的(.)/);
    const match2 = text.match(/(.)怎么写/);
    const match3 = text.match(/(.)字/);

    if (match1 && match1[2]) {
      char = match1[2];
    } else if (match2 && match2[1]) {
      char = match2[1];
    } else if (match3 && match3[1]) {
      char = match3[1];
    } else if (text.length === 1 && /[\u4e00-\u9fa5]/.test(text)) {
      char = text;
    } else {
        // Try to find any chinese character
        const chineseChars = text.match(/[\u4e00-\u9fa5]/g);
        if (chineseChars && chineseChars.length > 0) {
            // Take the last one or the one most likely to be the target?
            // "汉字的汉" -> 汉 is last.
            // "苹果" -> 果? No, maybe user wants to learn a specific char.
            // Let's stick to the last chinese character found if no pattern matches, 
            // assuming the child emphasizes the character at the end or it's the subject.
            // But "汉字的汉" -> '汉' is at index 0 and 3.
            // Let's just take the first one if it's a simple sentence?
            // Actually, let's try to be smart. If multiple chars, maybe ask user?
            // For now, let's take the *last* Chinese character as a fallback, 
            // as in "我想写汉" -> 汉.
            char = chineseChars[chineseChars.length - 1];
        }
    }

    if (char && /[\u4e00-\u9fa5]/.test(char)) {
      onCharacterFound(char);
    } else {
        setTranscript(`没听懂 "${text}"，请问"X怎么写"`);
    }
  };

  const [inputText, setInputText] = useState('');

  const handleManualSubmit = (e) => {
    e.preventDefault();
    if (inputText.trim()) {
      processText(inputText);
      setInputText('');
    }
  };

  return (
    <div className="voice-input-container" style={{ margin: '20px 0' }}>
      <button 
        onClick={startListening}
        disabled={isListening}
        style={{
          width: '80px',
          height: '80px',
          borderRadius: '50%',
          backgroundColor: isListening ? '#FF6B6B' : '#4ECDC4',
          color: 'white',
          fontSize: '30px',
          boxShadow: '0 5px 15px rgba(0,0,0,0.2)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto',
          transition: 'all 0.3s ease'
        }}
      >
        {isListening ? '👂' : '🎤'}
      </button>
      <p style={{ fontSize: '1.2rem', marginTop: '10px', minHeight: '1.5em' }}>
        {transcript || '点击麦克风，问我"汉字的汉怎么写"'}
      </p>

      <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px' }}>
        <form onSubmit={handleManualSubmit} style={{ display: 'flex', gap: '10px' }}>
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="或者输入汉字..."
            style={{
              padding: '10px 15px',
              borderRadius: '20px',
              border: '2px solid #ddd',
              fontSize: '1rem',
              outline: 'none',
              width: '150px'
            }}
          />
          <button
            type="submit"
            style={{
              backgroundColor: '#FFE66D',
              color: '#2C3E50',
              padding: '10px 20px',
              borderRadius: '20px',
              fontWeight: 'bold',
              boxShadow: '0 2px 5px rgba(0,0,0,0.1)'
            }}
          >
            查询
          </button>
        </form>
      </div>
    </div>
  );
};

export default VoiceInput;
