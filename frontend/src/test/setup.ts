// Global Vitest setup registering jest-dom matchers and cleaning up DOM after each test.
import '@testing-library/jest-dom/vitest';
import { afterEach } from 'vitest';
import { cleanup, configure } from '@testing-library/react';

// The default of 1 second is too short for a busy machine and makes tests fail at random.
configure({ asyncUtilTimeout: 5_000 });

afterEach(() => {
  cleanup();
});
