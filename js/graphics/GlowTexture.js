import * as THREE from 'three';

/** One soft round dot, shared by every cloud of points: without it a point is a square. Null without a canvas (tests). */
export const glowTexture = (() => {
  let texture = null;
  return () => {
    if (texture || !globalThis.document?.createElement) return texture;
    const canvas = document.createElement('canvas'); canvas.width = canvas.height = 64;
    const g = canvas.getContext?.('2d'); if (!g) return null;
    const gradient = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, 'rgba(255,255,255,1)'); gradient.addColorStop(.4, 'rgba(255,255,255,.5)'); gradient.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gradient; g.fillRect(0, 0, 64, 64);
    return (texture = new THREE.CanvasTexture(canvas));
  };
})();
