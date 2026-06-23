import React, { useContext } from 'react';
import { ThemeContext } from '../contexts/ThemeContext';

const AccessibilityToggle = () => {
  const { isHighContrast, toggleContrast } = useContext(ThemeContext);

  return (
    <button
      onClick={toggleContrast}
      className="text-sm border px-2 py-1 rounded bg-gray-200 hover:bg-gray-300"
    >
      {isHighContrast ? 'Normal Mode' : 'High Contrast Mode'}
    </button>
  );
};

export default AccessibilityToggle;
