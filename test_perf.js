const { performance } = require('perf_hooks');

const document = {
  querySelector: function(selector) {
    if (selector === 'video') {
      return {
        isConnected: true,
        getBoundingClientRect: function() {
          return { width: 500, height: 400, top: 0, left: 0 };
        },
        videoWidth: 1920,
        videoHeight: 1080
      };
    }
    return null;
  }
};

const iterations = 1000000;

const startBaseline = performance.now();
for (let i = 0; i < iterations; i++) {
  const videoElement = document.querySelector('video');
  if (!videoElement) continue;
  const rect = videoElement.getBoundingClientRect();
}
const endBaseline = performance.now();

let cachedVideoElement = null;
function getVideoElement() {
  if (!cachedVideoElement || !cachedVideoElement.isConnected) {
    cachedVideoElement = document.querySelector('video');
  }
  return cachedVideoElement;
}

const startOptimized = performance.now();
for (let i = 0; i < iterations; i++) {
  const videoElement = getVideoElement();
  if (!videoElement) continue;
  const rect = videoElement.getBoundingClientRect();
}
const endOptimized = performance.now();

console.log('Performance Measurement:');
console.log('========================');
console.log(`Baseline (querySelector): ${(endBaseline - startBaseline).toFixed(2)} ms`);
console.log(`Optimized (cached with isConnected): ${(endOptimized - startOptimized).toFixed(2)} ms`);
const improvement = ((endBaseline - startBaseline) - (endOptimized - startOptimized));
const percentage = (improvement / (endBaseline - startBaseline)) * 100;
console.log(`Improvement: ${percentage.toFixed(2)}% faster`);
