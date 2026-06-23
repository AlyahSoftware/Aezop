// setupTests.js
import '@testing-library/jest-dom'

// Mock scrollIntoView because jsdom doesn't implement it
window.HTMLElement.prototype.scrollIntoView = function() {};


