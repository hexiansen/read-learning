import React, { useState, useCallback } from 'react';

const DebounceButton = ({ onClick, delay = 500, children, style, disabled, ...props }) => {
  const [isDebouncing, setIsDebouncing] = useState(false);

  const handleClick = useCallback((e) => {
    if (isDebouncing || disabled) return;

    setIsDebouncing(true);
    if (onClick) {
      onClick(e);
    }

    setTimeout(() => {
      setIsDebouncing(false);
    }, delay);
  }, [onClick, delay, isDebouncing, disabled]);

  return (
    <button
      onClick={handleClick}
      disabled={disabled || isDebouncing}
      style={{
        ...style,
        opacity: isDebouncing || disabled ? 0.7 : 1,
        cursor: isDebouncing || disabled ? 'not-allowed' : 'pointer'
      }}
      {...props}
    >
      {children}
    </button>
  );
};

export default DebounceButton;
