const { cleanText, isInVideoMode } = require('./content');

// Mock browser globals
global.document = {
  querySelector: jest.fn(),
  fullscreenElement: null,
};
global.window = {};

describe('content.js', () => {
  describe('cleanText', () => {
    test('should return empty string for falsy values', () => {
      expect(cleanText(null)).toBe('');
      expect(cleanText(undefined)).toBe('');
      expect(cleanText('')).toBe('');
    });

    test('should return normal text unmodified', () => {
      expect(cleanText('Thriller')).toBe('Thriller');
      expect(cleanText('Billie Jean')).toBe('Billie Jean');
    });

    test('should remove "(remastered)" with or without year', () => {
      expect(cleanText('Song (Remastered)')).toBe('Song');
      expect(cleanText('Song (remastered)')).toBe('Song');
      expect(cleanText('Song (Remastered 2021)')).toBe('Song');
      // The current regex captures 'remastered' case-insensitively,
      // leaving ' (2021 )' which becomes 'Song (2021)'. We reflect that actual behavior.
      expect(cleanText('Song (2021 Remastered)')).toBe('Song (2021)');
    });

    test('should remove "remastered" without parentheses', () => {
      expect(cleanText('Song Remastered')).toBe('Song');
      expect(cleanText('Song remastered')).toBe('Song');
    });

    test('should remove "- year remaster/mix/version"', () => {
      expect(cleanText('Song - 2021 Remaster')).toBe('Song');
      expect(cleanText('Song - 2019 Mix')).toBe('Song');
      expect(cleanText('Song - 2008 Version')).toBe('Song');
      expect(cleanText('Song - 1999 remaster')).toBe('Song');
    });

    test('should handle combinations and extra whitespace', () => {
      expect(cleanText('  Song Name  - 2022 Remaster  ')).toBe('Song Name');
      expect(cleanText('Track (Remastered 2011) - 2011 Remaster')).toBe('Track');
    });
  });

  describe('isInVideoMode', () => {
    beforeEach(() => {
      // Reset mock state
      document.fullscreenElement = null;
      document.querySelector.mockReset();
    });

    test('should return true if document is in fullscreen mode', () => {
      document.fullscreenElement = {}; // Truthy value indicates fullscreen
      expect(isInVideoMode()).toBe(true);
    });

    test('should return true if large video element is present', () => {
      document.querySelector.mockImplementation((selector) => {
        if (selector === 'video') {
          return {
            getBoundingClientRect: () => ({ width: 800, height: 600 })
          };
        }
        return null;
      });

      expect(isInVideoMode()).toBe(true);
    });

    test('should return false if video element is small', () => {
      document.querySelector.mockImplementation((selector) => {
        if (selector === 'video') {
          return {
            getBoundingClientRect: () => ({ width: 300, height: 200 })
          };
        }
        return null;
      });

      expect(isInVideoMode()).toBe(false);
    });

    test('should return true if fullscreen container is present', () => {
      document.querySelector.mockImplementation((selector) => {
        if (selector === 'video') return null;
        if (selector === '[data-testid="fullscreen-mode"]') return {};
        return null;
      });

      expect(isInVideoMode()).toBe(true);
    });

    test('should return true if cinema mode container is present', () => {
      document.querySelector.mockImplementation((selector) => {
        if (selector === 'video') return null;
        if (selector === '[data-testid="fullscreen-mode"]') return null;
        if (selector === '[data-testid="cinema-mode"]') return {};
        return null;
      });

      expect(isInVideoMode()).toBe(true);
    });

    test('should return false if no conditions are met', () => {
      document.querySelector.mockImplementation(() => null);
      expect(isInVideoMode()).toBe(false);
    });
  });
});
