import React, { useState, useEffect, useRef } from 'react';
import cnchar from 'cnchar';
import 'cnchar-draw';
import 'cnchar-order';
import 'cnchar-radical';
import 'cnchar-words';
import DebounceButton from './DebounceButton';

const CharacterDisplay = ({ character }) => {
  const containerRef = useRef(null);
  const [mode, setMode] = useState('animation'); // 'animation' or 'test'
  const [refreshKey, setRefreshKey] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!character || !containerRef.current) return;

    setIsLoading(true);
    
    // Clear previous content
    containerRef.current.innerHTML = '';

    // Draw the character
    const option = {
      el: containerRef.current,
      type: mode === 'animation' ? cnchar.draw.TYPE.ANIMATION : cnchar.draw.TYPE.TEST,
      style: {
        length: 300, // Size
        radicalColor: '#FF6B6B', // Highlight radical
        lineColor: '#ddd', // Grid lines
        lineWidth: 2,
        strokeColor: '#333',
        showOutline: true, // Show outline
      },
      animation: {
        loop: true,
        autoStart: false, // We will start manually to sync with loading state
        stepByStep: false,
      },
      test: {
          strokeColor: '#333',
          drawingColor: '#FF6B6B',
          drawingWidth: 10,
          onTestStatus: (args) => {
              if (args.status === 'complete') {
                  console.log('Writing complete!');
              }
          }
      }
    };

    const drawResult = cnchar.draw(character, option);
    
    // Helper to handle writer start
    const handleWriter = (writer) => {
        // Enforce a minimum loading time to avoid flash
        // But if we want to ensure it's visible, we can just set it to false immediately if it was fast, 
        // OR we can keep it for at least X ms.
        // The user said "loading没了" which implies they want to see it or it's not working.
        // If it's synchronous, isLoading(true) -> isLoading(false) happens in same tick, so no render.
        // We need to force at least one render cycle with loading=true if we want to show it.
        // Or we can just use a small timeout.
        
        setTimeout(() => {
            setIsLoading(false);
            if (mode === 'animation' && writer && typeof writer.start === 'function') {
                // Add a tiny delay to ensure the loading mask is gone from DOM before animation starts visually
                setTimeout(() => {
                    writer.start();
                }, 50);
            }
        }, 300); // Minimum 300ms loading
    };

    if (drawResult && typeof drawResult.then === 'function') {
        // It's a promise (data loading)
        drawResult.then(writer => {
            handleWriter(writer);
        }).catch(err => {
            console.error(err);
            setIsLoading(false);
        });
    } else {
        // Synchronous (data already loaded)
        handleWriter(drawResult);
    }

  }, [character, mode, refreshKey]);

  return (
    <div className="character-display-card card" style={{ position: 'relative' }}>
      <div style={{ marginBottom: '15px', display: 'flex', justifyContent: 'center', gap: '10px' }}>
        <DebounceButton 
          onClick={() => setMode('animation')}
          style={{
            padding: '8px 16px',
            borderRadius: '20px',
            border: 'none',
            background: mode === 'animation' ? '#4ECDC4' : '#eee',
            color: mode === 'animation' ? '#fff' : '#666',
            fontWeight: 'bold',
            cursor: 'pointer'
          }}
        >
          👀 看笔画
        </DebounceButton>
        <DebounceButton 
          onClick={() => setMode('test')}
          style={{
            padding: '8px 16px',
            borderRadius: '20px',
            border: 'none',
            background: mode === 'test' ? '#FF6B6B' : '#eee',
            color: mode === 'test' ? '#fff' : '#666',
            fontWeight: 'bold',
            cursor: 'pointer'
          }}
        >
          ✍️ 我来写
        </DebounceButton>
      </div>

      <div 
        ref={containerRef} 
        style={{ 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center',
          minHeight: '320px',
          position: 'relative'
        }}
      >
        {!character && <span style={{color: '#ccc', fontSize: '20px'}}>请说出一个汉字</span>}
        {isLoading && character && (
            <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                background: 'rgba(255,255,255,0.8)',
                zIndex: 10
            }}>
                <div className="loading-spinner" style={{
                    width: '40px',
                    height: '40px',
                    border: '4px solid #f3f3f3',
                    borderTop: '4px solid #FF6B6B',
                    borderRadius: '50%',
                    animation: 'spin 1s linear infinite'
                }}></div>
            </div>
        )}
      </div>
      
      <div style={{ marginTop: '10px' }}>
        <DebounceButton
            onClick={() => setRefreshKey(k => k + 1)}
            style={{
                background: 'transparent',
                border: '1px solid #999',
                borderRadius: '15px',
                padding: '5px 15px',
                color: '#666',
                cursor: 'pointer',
                fontSize: '0.9rem',
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                margin: '0 auto'
            }}
        >
            <span>🔄</span>
            {mode === 'animation' ? '重播' : '重写'}
        </DebounceButton>
      </div>
    </div>
  );
};

export default CharacterDisplay;
