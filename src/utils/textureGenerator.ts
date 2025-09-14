import * as THREE from 'three';

// Enhanced wood texture for floors (horizontal planks)
export function createWoodFloorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  // Warmer, cozier wood colors
  const baseColor = '#A0845C'; // Warm honey oak
  const darkGrain = '#6B4E3D'; // Rich dark brown
  const lightGrain = '#C4A373'; // Light golden brown
  const mediumGrain = '#8B6F47'; // Medium brown

  // Fill base with warm wood tone
  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Create horizontal wood planks
  const plankHeight = 128;
  const numPlanks = canvas.height / plankHeight;

  for (let plank = 0; plank < numPlanks; plank++) {
    const y = plank * plankHeight;
    
    // Add plank separation lines
    ctx.fillStyle = darkGrain;
    ctx.fillRect(0, y, canvas.width, 2);
    ctx.fillRect(0, y + plankHeight - 2, canvas.width, 2);
    
    // Create wood grain within each plank
    for (let i = 0; i < 15; i++) {
      const grainY = y + (i / 15) * plankHeight;
      const amplitude = 20 + Math.random() * 30;
      
      ctx.strokeStyle = i % 3 === 0 ? darkGrain : mediumGrain;
      ctx.globalAlpha = 0.3 + Math.random() * 0.4;
      ctx.lineWidth = 1 + Math.random() * 2;
      
      ctx.beginPath();
      ctx.moveTo(0, grainY);
      
      for (let x = 0; x < canvas.width; x += 10) {
        const noise = Math.sin(x * 0.01) * amplitude * Math.random();
        ctx.lineTo(x, grainY + noise);
      }
      ctx.stroke();
    }
    
    // Add wood knots occasionally
    if (Math.random() > 0.7) {
      const knotX = Math.random() * canvas.width;
      const knotY = y + plankHeight / 2;
      const knotSize = 8 + Math.random() * 12;
      
      const gradient = ctx.createRadialGradient(knotX, knotY, 0, knotX, knotY, knotSize);
      gradient.addColorStop(0, darkGrain);
      gradient.addColorStop(0.7, mediumGrain);
      gradient.addColorStop(1, baseColor);
      
      ctx.globalAlpha = 0.8;
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.ellipse(knotX, knotY, knotSize, knotSize * 0.6, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    
    ctx.globalAlpha = 1;
  }

  // Add subtle wear patterns
  ctx.globalAlpha = 0.1;
  for (let i = 0; i < 50; i++) {
    ctx.fillStyle = Math.random() > 0.5 ? lightGrain : darkGrain;
    ctx.fillRect(Math.random() * canvas.width, Math.random() * canvas.height, 
                 20 + Math.random() * 40, 2 + Math.random() * 8);
  }
  ctx.globalAlpha = 1;

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(8, 8);
  
  return texture;
}

// Enhanced wood texture for walls (vertical panels)
export function createWoodWallTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  // Slightly darker, richer colors for walls
  const baseColor = '#8B7355'; // Warm walnut
  const darkGrain = '#5D4E37'; // Dark olive brown
  const lightGrain = '#A0845C'; // Light oak
  const mediumGrain = '#6F5F4F'; // Medium brown

  // Fill base
  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Create vertical wood panels
  const panelWidth = 128;
  const numPanels = canvas.width / panelWidth;

  for (let panel = 0; panel < numPanels; panel++) {
    const x = panel * panelWidth;
    
    // Add panel separation lines
    ctx.fillStyle = darkGrain;
    ctx.fillRect(x, 0, 3, canvas.height);
    ctx.fillRect(x + panelWidth - 3, 0, 3, canvas.height);
    
    // Create vertical wood grain within each panel
    for (let i = 0; i < 12; i++) {
      const grainX = x + (i / 12) * panelWidth;
      
      ctx.strokeStyle = i % 2 === 0 ? darkGrain : mediumGrain;
      ctx.globalAlpha = 0.2 + Math.random() * 0.3;
      ctx.lineWidth = 1 + Math.random() * 1.5;
      
      ctx.beginPath();
      ctx.moveTo(grainX, 0);
      
      for (let y = 0; y < canvas.height; y += 15) {
        const noise = Math.sin(y * 0.008) * 15 * Math.random();
        ctx.lineTo(grainX + noise, y);
      }
      ctx.stroke();
    }
    
    // Add decorative molding at panel centers
    const centerX = x + panelWidth / 2;
    ctx.strokeStyle = lightGrain;
    ctx.globalAlpha = 0.6;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(centerX, 50);
    ctx.lineTo(centerX, canvas.height - 50);
    ctx.stroke();
    
    ctx.globalAlpha = 1;
  }

  // Add some texture variation
  ctx.globalAlpha = 0.15;
  for (let i = 0; i < 30; i++) {
    ctx.fillStyle = Math.random() > 0.5 ? lightGrain : darkGrain;
    ctx.fillRect(Math.random() * canvas.width, Math.random() * canvas.height, 
                 8 + Math.random() * 20, 15 + Math.random() * 30);
  }
  ctx.globalAlpha = 1;

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(4, 6);
  
  return texture;
}

// Legacy function for backward compatibility
export function createWoodTexture(): THREE.CanvasTexture {
  return createWoodFloorTexture();
}

// Enhanced normal map for wood surfaces
export function createWoodNormalMap(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  // Create a neutral normal map base
  ctx.fillStyle = '#8080ff'; // Neutral normal (pointing up)
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Add wood grain bump variations
  for (let i = 0; i < 30; i++) {
    const y = (i / 30) * canvas.height;
    
    // Create subtle height variations for wood grain
    const gradient = ctx.createLinearGradient(0, y, canvas.width, y);
    gradient.addColorStop(0, `rgba(120, 120, 255, 0.3)`);
    gradient.addColorStop(0.5, `rgba(140, 140, 255, 0.2)`);
    gradient.addColorStop(1, `rgba(120, 120, 255, 0.3)`);
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, y, canvas.width, 20);
  }

  // Add plank separation bumps
  for (let i = 0; i < 8; i++) {
    const x = (i / 8) * canvas.width;
    ctx.fillStyle = `rgba(100, 100, 255, 0.4)`;
    ctx.fillRect(x - 2, 0, 4, canvas.height);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(8, 8);
  
  return texture;
}

// Create roughness map for realistic wood surface
export function createWoodRoughnessMap(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Base roughness
  ctx.fillStyle = '#999999'; // Medium roughness
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Add variation - wood grain areas are rougher
  for (let i = 0; i < 25; i++) {
    const y = (i / 25) * canvas.height;
    ctx.fillStyle = `rgba(${150 + Math.random() * 50}, ${150 + Math.random() * 50}, ${150 + Math.random() * 50}, 0.5)`;
    ctx.fillRect(0, y, canvas.width, 15);
  }

  // Smoother areas between planks
  for (let i = 0; i < 8; i++) {
    const x = (i / 8) * canvas.width;
    ctx.fillStyle = 'rgba(200, 200, 200, 0.3)';
    ctx.fillRect(x - 5, 0, 10, canvas.height);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(8, 8);
  
  return texture;
}
