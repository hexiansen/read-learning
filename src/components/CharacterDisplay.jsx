import React, { useEffect, useRef } from 'react';
import cnchar from 'cnchar';
import 'cnchar-draw';
import 'cnchar-order';
import 'cnchar-radical';
import 'cnchar-words';

const CharacterDisplay = ({ character }) => {
  const containerRef = useRef(null);

  useEffect(() => {
    if (!character || !containerRef.current) return;

    // Clear previous content
    containerRef.current.innerHTML = '';

    // Draw the character
    // cnchar.draw returns an object, but it appends to the element if 'el' is provided.
    cnchar.draw(character, {
      el: containerRef.current,
      type: cnchar.draw.TYPE.ANIMATION,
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
        autoStart: true,
        stepByStep: false,
      },
      test: {
          strokeColor: '#ccc' // Color for the background character in test mode (not used here but good to know)
      }
    });

  }, [character]);

  return (
    <div className="character-display-card card">
      <div 
        ref={containerRef} 
        style={{ 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center',
          minHeight: '320px'
        }}
      >
        {!character && <span style={{color: '#ccc', fontSize: '20px'}}>请说出一个汉字</span>}
      </div>
    </div>
  );
};

export default CharacterDisplay;
