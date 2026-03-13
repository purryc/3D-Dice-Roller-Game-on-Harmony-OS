import * as THREE from 'three';

export function createDiceTexture(number: number) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  
  // Background
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 256, 256);
  
  // Border
  ctx.strokeStyle = '#e0e0e0';
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, 246, 246);

  ctx.fillStyle = '#000000';
  const drawDot = (x: number, y: number) => {
    ctx.beginPath();
    ctx.arc(x, y, 24, 0, Math.PI * 2);
    ctx.fill();
  };

  const positions = {
    center: [128, 128],
    tl: [64, 64],
    tr: [192, 64],
    ml: [64, 128],
    mr: [192, 128],
    bl: [64, 192],
    br: [192, 192],
  };

  if (number === 1) {
    ctx.fillStyle = '#ff3333';
    drawDot(positions.center[0], positions.center[1]);
  } else if (number === 2) {
    drawDot(positions.tl[0], positions.tl[1]);
    drawDot(positions.br[0], positions.br[1]);
  } else if (number === 3) {
    drawDot(positions.tl[0], positions.tl[1]);
    drawDot(positions.center[0], positions.center[1]);
    drawDot(positions.br[0], positions.br[1]);
  } else if (number === 4) {
    drawDot(positions.tl[0], positions.tl[1]);
    drawDot(positions.tr[0], positions.tr[1]);
    drawDot(positions.bl[0], positions.bl[1]);
    drawDot(positions.br[0], positions.br[1]);
  } else if (number === 5) {
    drawDot(positions.tl[0], positions.tl[1]);
    drawDot(positions.tr[0], positions.tr[1]);
    drawDot(positions.center[0], positions.center[1]);
    drawDot(positions.bl[0], positions.bl[1]);
    drawDot(positions.br[0], positions.br[1]);
  } else if (number === 6) {
    drawDot(positions.tl[0], positions.tl[1]);
    drawDot(positions.tr[0], positions.tr[1]);
    drawDot(positions.ml[0], positions.ml[1]);
    drawDot(positions.mr[0], positions.mr[1]);
    drawDot(positions.bl[0], positions.bl[1]);
    drawDot(positions.br[0], positions.br[1]);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 16;
  return texture;
}
