import 'whatwg-fetch';
import 'jest-styled-components';
import '@testing-library/jest-dom/jest-globals';

// jsdom has no ResizeObserver.
const noop = () => {};
global.ResizeObserver = function ResizeObserver() {
  return { observe: noop, unobserve: noop, disconnect: noop };
} as unknown as typeof ResizeObserver;
