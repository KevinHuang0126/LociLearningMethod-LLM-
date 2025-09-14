import * as THREE from 'three';

export function createWoodTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Base wood color
  const baseColor = '#8B4513'; // Saddle brown
  const grainColor = '#654321'; // Dark brown
  const lightColor = '#D2B48C'; // Tan

  // Fill base
  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Add wood grain pattern
  for (let i = 0; i < 20; i++) {
    const y = (i / 20) * canvas.height;
    const gradient = ctx.createLinearGradient(0, y, canvas.width, y);
    
    // Create wood grain effect
    gradient.addColorStop(0, grainColor);
    gradient.addColorStop(0.3, baseColor);
    gradient.addColorStop(0.7, lightColor);
    gradient.addColorStop(1, grainColor);
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, y, canvas.width, 25);
    
    // Add some noise/variation
    ctx.globalAlpha = 0.1;
    ctx.fillStyle = Math.random() > 0.5 ? grainColor : lightColor;
    ctx.fillRect(0, y, canvas.width, 25);
    ctx.globalAlpha = 1;
  }

  // Add vertical wood planks
  for (let i = 0; i < 8; i++) {
    const x = (i / 8) * canvas.width;
    ctx.strokeStyle = grainColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }

  // Add some wood knots
  for (let i = 0; i < 5; i++) {
    const x = Math.random() * canvas.width;
    const y = Math.random() * canvas.height;
    const radius = 10 + Math.random() * 15;
    
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
    gradient.addColorStop(0, grainColor);
    gradient.addColorStop(1, baseColor);
    
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(10, 10); // Repeat the texture 10 times in each direction
  
  return texture;
}

export function createWoodNormalMap(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Create a simple normal map for wood grain
  ctx.fillStyle = '#8080ff'; // Neutral normal (pointing up)
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Add some variation for wood grain bumps
  for (let i = 0; i < 20; i++) {
    const y = (i / 20) * canvas.height;
    ctx.fillStyle = `rgba(128, 128, ${200 + Math.random() * 55}, 0.3)`;
    ctx.fillRect(0, y, canvas.width, 25);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(10, 10);
  
  return texture;
}
