import * as THREE from 'three';

// Create paper texture for notebook pages
export function createPaperTexture(): THREE.Texture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Base paper color - off-white with slight yellowing
  ctx.fillStyle = '#F8F6F0';
  ctx.fillRect(0, 0, 512, 512);

  // Add paper grain texture
  for (let i = 0; i < 8000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const opacity = Math.random() * 0.1;
    ctx.fillStyle = `rgba(200, 180, 160, ${opacity})`;
    ctx.fillRect(x, y, 1, 1);
  }

  // Add subtle horizontal lines (ruled paper)
  ctx.strokeStyle = 'rgba(180, 200, 220, 0.3)';
  ctx.lineWidth = 0.5;
  for (let y = 40; y < 512; y += 24) {
    ctx.beginPath();
    ctx.moveTo(40, y);
    ctx.lineTo(480, y);
    ctx.stroke();
  }

  // Add left margin line
  ctx.strokeStyle = 'rgba(220, 100, 100, 0.4)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(80, 20);
  ctx.lineTo(80, 492);
  ctx.stroke();

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(1, 1);
  return texture;
}

// Create leather cover texture for notebooks
export function createLeatherCoverTexture(color: string = '#8B4513'): THREE.Texture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Base leather color
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 512, 512);

  // Add leather grain pattern
  for (let i = 0; i < 15000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const size = Math.random() * 2 + 1;
    const opacity = Math.random() * 0.3 + 0.1;
    
    // Darken some spots for leather texture
    if (Math.random() > 0.5) {
      ctx.fillStyle = `rgba(0, 0, 0, ${opacity * 0.5})`;
    } else {
      ctx.fillStyle = `rgba(255, 255, 255, ${opacity * 0.3})`;
    }
    
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fill();
  }

  // Add some larger leather creases
  for (let i = 0; i < 20; i++) {
    const x1 = Math.random() * 512;
    const y1 = Math.random() * 512;
    const x2 = x1 + (Math.random() - 0.5) * 100;
    const y2 = y1 + (Math.random() - 0.5) * 100;
    
    ctx.strokeStyle = `rgba(0, 0, 0, ${Math.random() * 0.2 + 0.1})`;
    ctx.lineWidth = Math.random() * 2 + 1;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

// Create fabric cover texture for cloth-bound notebooks
export function createFabricCoverTexture(color: string = '#2F4F4F'): THREE.Texture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Base fabric color
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 512, 512);

  // Add fabric weave pattern
  const weaveSize = 4;
  for (let x = 0; x < 512; x += weaveSize) {
    for (let y = 0; y < 512; y += weaveSize) {
      const brightness = ((x + y) % (weaveSize * 2)) < weaveSize ? 0.9 : 1.1;
      const r = parseInt(color.slice(1, 3), 16) * brightness;
      const g = parseInt(color.slice(3, 5), 16) * brightness;
      const b = parseInt(color.slice(5, 7), 16) * brightness;
      
      ctx.fillStyle = `rgb(${Math.min(255, r)}, ${Math.min(255, g)}, ${Math.min(255, b)})`;
      ctx.fillRect(x, y, weaveSize, weaveSize);
    }
  }

  // Add some random fabric texture
  for (let i = 0; i < 3000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const opacity = Math.random() * 0.15;
    ctx.fillStyle = `rgba(255, 255, 255, ${opacity})`;
    ctx.fillRect(x, y, 1, 1);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

// Create notebook spine texture with embossed title
export function createSpineTexture(title: string, color: string = '#8B4513'): THREE.Texture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Base spine color (slightly darker than cover)
  const r = Math.max(0, parseInt(color.slice(1, 3), 16) - 30);
  const g = Math.max(0, parseInt(color.slice(3, 5), 16) - 30);
  const b = Math.max(0, parseInt(color.slice(5, 7), 16) - 30);
  const spineColor = `rgb(${r}, ${g}, ${b})`;
  
  ctx.fillStyle = spineColor;
  ctx.fillRect(0, 0, 128, 512);

  // Add spine ridges
  for (let y = 0; y < 512; y += 2) {
    const opacity = Math.sin(y * 0.1) * 0.1 + 0.1;
    ctx.fillStyle = `rgba(255, 255, 255, ${opacity})`;
    ctx.fillRect(0, y, 128, 1);
  }

  // Add title text (rotated)
  ctx.save();
  ctx.translate(64, 256);
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = '#DAA520';
  ctx.font = 'bold 24px serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title.toUpperCase(), 0, 0);
  
  // Add embossed effect
  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.fillText(title.toUpperCase(), 1, 1);
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  return texture;
}

// Create normal map for leather/fabric bump effect
export function createCoverNormalMap(): THREE.Texture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Base normal color (neutral)
  ctx.fillStyle = '#8080FF';
  ctx.fillRect(0, 0, 512, 512);

  // Add bump details
  for (let i = 0; i < 5000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const size = Math.random() * 3 + 1;
    
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, size);
    gradient.addColorStop(0, '#A0A0FF');
    gradient.addColorStop(1, '#6060FF');
    
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}
