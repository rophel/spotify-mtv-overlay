
const { isInVideoMode, setOverlayElement } = require('./content.js');

describe('content.js', () => {
  describe('isInVideoMode', () => {
    let mockOverlayElement;
    let mockVideoElement;
    let mockFullscreenContainer;

    beforeEach(() => {
      // Reset mocks for global document
      mockVideoElement = null;
      mockFullscreenContainer = null;

      global.document = {
        fullscreenElement: null,
        querySelector: jest.fn((selector) => {
          if (selector === 'video') return mockVideoElement;
          if (selector === '[data-testid="fullscreen-mode"]' || selector === '[data-testid="cinema-mode"]') {
            return mockFullscreenContainer;
          }
          return null;
        })
      };

      // Create a mock overlay element
      const createMockElement = () => {
        const attributes = {};
        return {
          setAttribute: jest.fn((key, value) => { attributes[key] = value; }),
          removeAttribute: jest.fn((key) => { delete attributes[key]; }),
          getAttribute: jest.fn((key) => attributes[key] || null)
        };
      };

      mockOverlayElement = createMockElement();
      setOverlayElement(mockOverlayElement);
    });

    afterEach(() => {
      setOverlayElement(null);
      delete global.document;
    });

    it('should return true and set data-fullscreen when document is in fullscreen', () => {
      global.document.fullscreenElement = {};

      const result = isInVideoMode();

      expect(result).toBe(true);
      expect(mockOverlayElement.setAttribute).toHaveBeenCalledWith('data-fullscreen', 'true');
    });

    it('should return true and set data-expanded when a large video element is present', () => {
      mockVideoElement = {
        getBoundingClientRect: jest.fn(() => ({ width: 401, height: 301 }))
      };

      const result = isInVideoMode();

      expect(result).toBe(true);
      expect(mockOverlayElement.setAttribute).toHaveBeenCalledWith('data-expanded', 'true');
      expect(mockOverlayElement.removeAttribute).toHaveBeenCalledWith('data-fullscreen');
    });

    it('should return false when a video element is small', () => {
      mockVideoElement = {
        getBoundingClientRect: jest.fn(() => ({ width: 400, height: 300 }))
      };

      const result = isInVideoMode();

      expect(result).toBe(false);
      expect(mockOverlayElement.removeAttribute).toHaveBeenCalledWith('data-fullscreen');
      expect(mockOverlayElement.removeAttribute).toHaveBeenCalledWith('data-expanded');
    });

    it('should return true and set data-expanded when fullscreen-mode container is present', () => {
      mockFullscreenContainer = {};

      const result = isInVideoMode();

      expect(result).toBe(true);
      expect(mockOverlayElement.setAttribute).toHaveBeenCalledWith('data-expanded', 'true');
    });

    it('should return false and clear attributes when not in video mode', () => {
      const result = isInVideoMode();

      expect(result).toBe(false);
      expect(mockOverlayElement.removeAttribute).toHaveBeenCalledWith('data-fullscreen');
      expect(mockOverlayElement.removeAttribute).toHaveBeenCalledWith('data-expanded');
    });

    it('should not throw if overlayElement is null', () => {
      setOverlayElement(null);
      global.document.fullscreenElement = {};

      expect(() => {
        const result = isInVideoMode();
        expect(result).toBe(true);
      }).not.toThrow();
    });
  });
});
