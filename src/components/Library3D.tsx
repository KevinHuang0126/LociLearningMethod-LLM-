import React, { useRef, useCallback, useState, useMemo, Suspense } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Box, Plane, Text } from '@react-three/drei';
import * as THREE from 'three';
import WASDControls from './WASDControls';
import NoteEditor from './NoteEditor';
import { FloorPlanView } from './FloorPlanView';
import GameOverlay from './GameOverlay';
import LibrarianChat from './LibrarianChat';
import { useShelves, useNotes, useAppStore } from '../store';
import { createWoodFloorTexture, createWoodWallTexture, createWoodRoofTexture, createWoodNormalMap, createWoodRoughnessMap } from '../utils/textureGenerator';


// Librarian Booth Component
function LibrarianBooth({ registerObject }: { registerObject?: (obj: THREE.Object3D) => void }) {
  const deskRef = useRef<THREE.Mesh>(null);

  // Register desk for collision detection
  React.useEffect(() => {
    if (deskRef.current && registerObject) {
      deskRef.current.userData = { type: 'desk', deskId: 'librarian-desk' };
      registerObject(deskRef.current);
    }
  }, [registerObject]);

  return (
    <group position={[12, 0, 12]} rotation={[0, Math.PI * 0.75, 0]}>
      {/* Desk - much shorter */}
      <Box ref={deskRef} args={[4, 1.5, 2]} position={[0, 0.75, 0]}>
        <meshStandardMaterial 
          color="#8B4513"
          roughness={0.7}
          metalness={0.2}
        />
      </Box>
      
      {/* Chair - smaller and lower */}
      <group position={[1.5, 0, 0]} rotation={[0, Math.PI * 0.5, 0]}>
        {/* Chair seat */}
        <Box args={[0.8, 0.08, 0.8]} position={[0, 0.4, 0]}>
          <meshStandardMaterial color="#654321" />
        </Box>
        {/* Chair back */}
        <Box args={[0.8, 1, 0.08]} position={[0, 0.9, -0.36]}>
          <meshStandardMaterial color="#654321" />
        </Box>
        {/* Chair legs */}
        {[[-0.3, -0.3], [0.3, -0.3], [-0.3, 0.3], [0.3, 0.3]].map(([x, z], i) => (
          <Box key={i} args={[0.08, 0.4, 0.08]} position={[x, 0.2, z]}>
            <meshStandardMaterial color="#654321" />
          </Box>
        ))}
      </group>
      
      {/* Name Plate - center of desk */}
      <Text
        position={[0, 1.6, 0]}
        fontSize={0.25}
        color="black"
        anchorX="center"
        anchorY="middle"
      >
        Librarian
      </Text>
      
      {/* Small desk lamp - lower and smaller */}
      <group position={[0.8, 1.5, 0.8]}>
        {/* Lamp base */}
        <Box args={[0.25, 0.08, 0.25]} position={[0, 0, 0]}>
          <meshStandardMaterial color="#444444" />
        </Box>
        {/* Lamp stem */}
        <Box args={[0.04, 0.4, 0.04]} position={[0, 0.2, 0]}>
          <meshStandardMaterial color="#444444" />
        </Box>
        {/* Lamp shade */}
        <Box args={[0.3, 0.2, 0.3]} position={[0, 0.5, 0]}>
          <meshStandardMaterial color="#F5F5DC" />
        </Box>
        {/* Warm light */}
        <pointLight 
          position={[0, 0.4, 0]} 
          intensity={1.2} 
          color="#FFE4B5"
          distance={4}
          decay={2}
        />
      </group>

      {/* Information sign - lower */}
      <group position={[-1.5, 1.8, 0]} rotation={[0, Math.PI * 0.25, 0]}>
        <Box args={[1, 0.6, 0.04]} position={[0, 0, 0]}>
          <meshStandardMaterial color="#FFFFFF" />
        </Box>
        <Text
          position={[0, 0.15, 0.025]}
          fontSize={0.1}
          color="black"
          anchorX="center"
          anchorY="middle"
          maxWidth={0.8}
        >
          Need Help?
        </Text>
        <Text
          position={[0, -0.08, 0.025]}
          fontSize={0.07}
          color="black"
          anchorX="center"
          anchorY="middle"
          maxWidth={0.8}
        >
          Ask the Librarian
        </Text>
      </group>
    </group>
  );
}

// 3D Shelf Component
function Shelf({ shelf, notes, registerObject, isSelected = false, isReorganizeMode = false }: { 
  shelf: any; 
  notes: any[]; 
  registerObject?: (obj: THREE.Object3D) => void;
  isSelected?: boolean;
  isReorganizeMode?: boolean;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  
  // Create wood textures for shelves
  const shelfTexture = useMemo(() => {
    const texture = createWoodFloorTexture();
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(2, 1); // Repeat texture for better wood grain visibility
    return texture;
  }, []);
  const wallTexture = useMemo(() => createWoodWallTexture(), []);
  const normalMap = useMemo(() => {
    const texture = createWoodNormalMap();
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(2, 1);
    return texture;
  }, []);
  const roughnessMap = useMemo(() => {
    const texture = createWoodRoughnessMap();
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(2, 1);
    return texture;
  }, []);

  // Removed floating animation to prevent phasing through ground


  // Register shelf for raycasting
  React.useEffect(() => {
    if (meshRef.current && registerObject) {
      meshRef.current.userData = { shelfId: shelf.id };
      registerObject(meshRef.current);
    }
  }, [shelf.id, registerObject]);

  return (
    <group position={[shelf.position.x, shelf.position.y, shelf.position.z]}>
      {/* Shelf Base - Rich wood with texture */}
      <Box
        ref={meshRef}
        args={[4.1, 0.3, 1.1]}
        position={[0, 0, 0.05]}
      >
        <meshStandardMaterial 
          map={shelfTexture}
          normalMap={normalMap}
          roughnessMap={roughnessMap}
          color={isSelected ? "#FFD700" : isReorganizeMode ? "#FFA500" : "#FFFFFF"}
          emissive={isSelected ? "#444400" : isReorganizeMode ? "#442200" : "#000000"}
          roughness={0.6}
          metalness={0.02}
        />
      </Box>
      
      {/* Second Shelf Layer */}
      <Box
        args={[4.1, 0.3, 1.1]}
        position={[0, 1.5, 0.05]}
      >
        <meshStandardMaterial 
          map={shelfTexture}
          normalMap={normalMap}
          roughnessMap={roughnessMap}
          color={isSelected ? "#FFD700" : isReorganizeMode ? "#FFA500" : "#FFFFFF"}
          emissive={isSelected ? "#444400" : isReorganizeMode ? "#442200" : "#000000"}
          roughness={0.6}
          metalness={0.02}
        />
      </Box>
      
      {/* Third Shelf Layer */}
      <Box
        args={[4.1, 0.3, 1.1]}
        position={[0, 3.0, 0.05]}
      >
        <meshStandardMaterial 
          map={shelfTexture}
          normalMap={normalMap}
          roughnessMap={roughnessMap}
          color={isSelected ? "#FFD700" : isReorganizeMode ? "#FFA500" : "#FFFFFF"}
          emissive={isSelected ? "#444400" : isReorganizeMode ? "#442200" : "#000000"}
          roughness={0.6}
          metalness={0.02}
        />
      </Box>
      
      {/* Shelf Back Panel - Taller to accommodate 3 layers */}
      <Box
        args={[4, 3.5, 0.2]}
        position={[0, 1.75, -0.65]}
      >
        <meshStandardMaterial 
          map={wallTexture}
          normalMap={normalMap}
          roughnessMap={roughnessMap}
          color="#7A6B4F"
          roughness={0.85}
          metalness={0.05}
        />
      </Box>
      
      {/* Shelf Side Supports - Taller for 3 layers, aligned with back wall */}
      <Box args={[0.2, 3.5, 1.2]} position={[-2.05, 1.75, -0.05]}>
        <meshStandardMaterial 
          map={wallTexture}
          color="#6B5B3F"
          roughness={0.9}
          metalness={0.02}
        />
      </Box>
      <Box args={[0.2, 3.5, 1.2]} position={[2.05, 1.75, -0.05]}>
        <meshStandardMaterial 
          map={wallTexture}
          color="#6B5B3F"
          roughness={0.9}
          metalness={0.02}
        />
      </Box>

      {/* Elegant Shelf Label Plaque - Moved higher for 3-layer shelf */}
      <Box args={[2, 0.4, 0.1]} position={[0, 3.8, -0.45]}>
        <meshStandardMaterial 
          color="#4A3C28"
          roughness={0.3}
          metalness={0.1}
        />
      </Box>
      <Text
        position={[0, 3.8, -0.4]}
        fontSize={0.2}
        color="#D4AF37"
        anchorX="center"
        anchorY="middle"
      >
        {shelf.name}
      </Text>

      {/* Notes on Shelves - Distributed across 3 layers */}
      {notes && notes.length > 0 ? (
        notes.map((note, index) => {
          const maxBooksPerShelf = 16; // Increased to span entire shelf
          const shelfLayer = Math.floor(index / maxBooksPerShelf);
          const positionOnShelf = index % maxBooksPerShelf;
          
          // Calculate Y position based on shelf layer (0=bottom, 1=middle, 2=top)
          // Shelf surfaces are at Y: 0, 1.5, 3.0 with thickness 0.3
          // Books need to sit ON TOP of shelves, so add half book height + shelf thickness
          const shelfSurfaceHeights = [0.15, 1.65, 3.15]; // Top of each shelf surface
          const bookHeight = 1.4;
          const yPositions = shelfSurfaceHeights.map(height => height + bookHeight/2); // Center books above shelf
          const yPos = yPositions[shelfLayer % 3] || yPositions[0];
          
          // Calculate X position to span entire shelf width (4.1 units wide)
          const shelfWidth = 4.1;
          const bookSpacing = shelfWidth / maxBooksPerShelf;
          const xPos = -shelfWidth/2 + 0.3 + (positionOnShelf + 0.5) * bookSpacing; // Shifted right by 0.3 units
          
          // Add slight random rotation for natural look
          const rotationY = (index * 0.1) % 0.2 - 0.1;
          
          return (
            <group key={note.id} rotation={[0, rotationY, 0]}>
              <Notebook
                note={note}
                position={[
                  xPos,
                  yPos,
                  0.3 + (shelfLayer * 0.05) // Position books in front of shelf back wall
                ]}
                registerObject={registerObject}
              />
            </group>
          );
        })
      ) : (
        <Text
          position={[0, 1.5, 0]}
          fontSize={0.2}
          color="#888888"
          anchorX="center"
          anchorY="middle"
        >
          No notes on this shelf
        </Text>
      )}
    </group>
  );
}

// Helper function to get notebook material properties
function getNotebookMaterial(note: any) {
  if (note.tags?.includes('important')) {
    return { color: '#8B0000', leather: true }; // Deep red leather
  } else if (note.tags?.includes('work')) {
    return { color: '#2F4F4F', leather: false }; // Dark slate cloth
  } else if (note.tags?.includes('personal')) {
    return { color: '#4682B4', leather: true }; // Steel blue leather
  } else {
    return { color: '#8B4513', leather: true }; // Saddle brown leather
  }
}

// 3D Notebook Component - Realistic textured notebooks
function Notebook({ note, position, registerObject }: { 
  note: any; 
  position: [number, number, number]; 
  registerObject?: (obj: THREE.Object3D) => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const spineRef = useRef<THREE.Mesh>(null);
  const frontCoverRef = useRef<THREE.Mesh>(null);
  const backCoverRef = useRef<THREE.Mesh>(null);

  const bookMaterial = getNotebookMaterial(note);
  
  console.log('Rendering notebook:', note?.title || 'NO TITLE', 'at position:', position);
  console.log('Note data:', note);
  console.log('Book material:', bookMaterial);
  
  if (!note) {
    console.error('Notebook component received null/undefined note!');
    return null;
  }
  
  if (!note.title) {
    console.error('Note missing title:', note);
    return null;
  }

  // Add crosshair-based hover detection
  const { camera, raycaster: sceneRaycaster } = useThree();
  
  useFrame(() => {
    // Cast ray from crosshair (center of screen) to detect hover
    if (sceneRaycaster && camera && groupRef.current) {
      sceneRaycaster.setFromCamera(new THREE.Vector2(0, 0), camera);
      const intersects = sceneRaycaster.intersectObjects([
        spineRef.current, 
        frontCoverRef.current, 
        backCoverRef.current
      ].filter(Boolean) as THREE.Object3D[], false);
      
      const isHovered = intersects.length > 0;
      
      // Apply hover animation to the entire notebook group
      const scale = isHovered ? 1.05 : 1;
      const rotationY = isHovered ? 0.1 : 0;
      
      // Animate the entire group instead of individual components
      groupRef.current.scale.lerp(new THREE.Vector3(scale, scale, scale), 0.1);
      groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, rotationY, 0.1);
    }
  });

  // Register clickable objects for raycasting
  React.useEffect(() => {
    if (registerObject) {
      [spineRef, frontCoverRef, backCoverRef].forEach(ref => {
        if (ref.current) {
          ref.current.userData = { noteId: note.id };
          registerObject(ref.current);
        }
      });
    }
  }, [note.id, registerObject]);
  
  // Stable random values for consistent sizing
  const stableRandom1 = useMemo(() => {
    let hash = 0;
    for (let i = 0; i < note.id.length; i++) {
      const char = note.id.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return Math.abs(hash) / 2147483647;
  }, [note.id]);
  
  const stableRandom2 = useMemo(() => {
    let hash = 0;
    for (let i = 0; i < note.title.length; i++) {
      const char = note.title.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return Math.abs(hash) / 2147483647;
  }, [note.title]);
  
  // Notebook dimensions - library style (spine facing forward)
  const thickness = 0.12 + stableRandom1 * 0.08; // Book thickness (depth)
  const width = 0.8 + stableRandom2 * 0.2; // Book width (spine to spine)
  const height = 1.0; // Further reduced height to prevent clipping

  return (
    <group
      ref={groupRef}
      position={position}
    >
      {/* Front Cover - positioned correctly for spine-forward view */}
      <Box 
        ref={frontCoverRef}
        args={[0.02, height, width]} 
        position={[thickness/2, 0, 0]}
      >
        <meshStandardMaterial 
          color={bookMaterial.color}
          roughness={bookMaterial.leather ? 0.8 : 0.6}
          metalness={0.02}
        />
      </Box>
      
      {/* Back Cover - positioned correctly for spine-forward view */}
      <Box 
        ref={backCoverRef}
        args={[0.02, height, width]} 
        position={[-thickness/2, 0, 0]}
      >
        <meshStandardMaterial 
          color={bookMaterial.color}
          roughness={bookMaterial.leather ? 0.8 : 0.6}
          metalness={0.02}
        />
      </Box>
      
      {/* Spine - facing the user (front face) */}
      <Box 
        ref={spineRef}
        args={[thickness, height, 0.02]} 
        position={[0, 0, width/2]}
      >
        <meshStandardMaterial 
          color={bookMaterial.color}
          roughness={0.9}
          metalness={0.01}
        />
      </Box>
      
      {/* Pages - internal book pages */}
      <Box args={[thickness * 0.9, height * 0.95, width * 0.9]} position={[0, 0, 0]}>
        <meshStandardMaterial 
          color="#F8F6F0"
          roughness={0.9}
          metalness={0.0}
        />
      </Box>
      
      {/* Title on spine - now facing forward with proper Z offset */}
      <Text
        position={[0, 0, width/2 + 0.03]}
        fontSize={0.08}
        color="#DAA520"
        anchorX="center"
        anchorY="middle"
        maxWidth={height * 0.8}
        rotation={[0, 0, Math.PI/2]}
        renderOrder={1}
      >
        {note.title.toUpperCase()}
      </Text>
      
      {/* Page edges (visible from the sides) */}
      <Box args={[0.01, height * 0.95, width * 0.9]} position={[thickness/2 - 0.005, 0, 0]}>
        <meshStandardMaterial 
          color="#F0EDE6"
          roughness={1.0}
          metalness={0.0}
        />
      </Box>
      <Box args={[0.01, height * 0.95, width * 0.9]} position={[-thickness/2 + 0.005, 0, 0]}>
        <meshStandardMaterial 
          color="#F0EDE6"
          roughness={1.0}
          metalness={0.0}
        />
      </Box>
      
      {/* Bookmark ribbon (for important notes) - adjusted for spine-forward orientation */}
      {note.tags?.includes('important') && (
        <Box args={[thickness * 0.1, height * 0.6, 0.005]} position={[0, height * 0.2, width/2 + 0.02]}>
          <meshStandardMaterial 
            color="#DC143C"
            roughness={0.7}
            metalness={0.1}
          />
        </Box>
      )}
      
      {/* Elastic band (for work notes) - adjusted for spine-forward orientation */}
      {note.tags?.includes('work') && (
        <>
          <Box args={[thickness + 0.02, 0.02, 0.01]} position={[0, 0, width/2 + 0.02]}>
            <meshStandardMaterial 
              color="#2F2F2F"
              roughness={0.8}
              metalness={0.0}
            />
          </Box>
          <Box args={[0.02, height + 0.02, 0.01]} position={[0, 0, width/2 + 0.02]}>
            <meshStandardMaterial 
              color="#2F2F2F"
              roughness={0.8}
              metalness={0.0}
            />
          </Box>
        </>
      )}
      
      {/* Corner protectors (for personal notes) - adjusted for spine-forward orientation */}
      {note.tags?.includes('personal') && (
        <>
          {[[-thickness/2, height/2], [thickness/2, height/2], [-thickness/2, -height/2], [thickness/2, -height/2]].map((pos, i) => (
            <Box key={i} args={[0.08, 0.08, 0.01]} position={[pos[0], pos[1], width/2 + 0.005]}>
              <meshStandardMaterial 
                color="#B8860B"
                roughness={0.3}
                metalness={0.7}
              />
            </Box>
          ))}
        </>
      )}
    </group>
  );
}

// Floating Note Component (for notes not on shelves)
function FloatingNote({ note, registerObject }: { note: any; registerObject?: (obj: THREE.Object3D) => void }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const { selectNote, openEditor } = useAppStore();

  useFrame(({ clock }) => {
    if (meshRef.current) {
      // Floating animation
      meshRef.current.position.y = note.position.y + Math.sin(clock.elapsedTime + note.position.x) * 0.2;
      meshRef.current.rotation.y = Math.sin(clock.elapsedTime * 0.3) * 0.1;
    }
  });

  const handleClick = () => {
    selectNote(note.id);
    openEditor(note.id);
  };

  // Register object for raycasting and set userData
  React.useEffect(() => {
    if (meshRef.current && registerObject) {
      meshRef.current.userData = { noteId: note.id };
      registerObject(meshRef.current);
    }
  }, [note.id, registerObject]);

  return (
    <Box
      ref={meshRef}
      args={[0.8, 1, 0.1]}
      position={[note.position.x, note.position.y, note.position.z]}
      onClick={handleClick}
    >
      <meshStandardMaterial color="#FFD93D" />
      
      <Text
        position={[0, 0, 0.06]}
        fontSize={0.1}
        color="black"
        anchorX="center"
        anchorY="middle"
        maxWidth={0.7}
      >
        {note.title}
      </Text>
    </Box>
  );
}

// Wooden Floor Component
function WoodenFloor({ boundarySize = 50 }: { boundarySize?: number }) {
  const floorTexture = useMemo(() => createWoodFloorTexture(), []);
  const wallTexture = useMemo(() => createWoodWallTexture(), []);
  const roofTexture = useMemo(() => createWoodRoofTexture(), []);
  const normalMap = useMemo(() => createWoodNormalMap(), []);
  const roughnessMap = useMemo(() => createWoodRoughnessMap(), []);

  return (
    <group>
      {/* Main Wooden Floor */}
      <Plane args={[100, 100]} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <meshStandardMaterial 
          map={floorTexture}
          normalMap={normalMap}
          roughnessMap={roughnessMap}
          roughness={0.9}
          metalness={0.05}
        />
      </Plane>
      
      {/* Subtle grid lines for navigation reference */}
      {Array.from({ length: 11 }, (_, i) => (
        <group key={`grid-${i}`}>
          {/* Horizontal lines */}
          <Box args={[100, 0.02, 0.05]} position={[0, 0.005, (i - 5) * 10]}>
            <meshStandardMaterial color="#654321" transparent opacity={0.2} />
          </Box>
          {/* Vertical lines */}
          <Box args={[0.05, 0.02, 100]} position={[(i - 5) * 10, 0.005, 0]}>
            <meshStandardMaterial color="#654321" transparent opacity={0.2} />
          </Box>
        </group>
      ))}
      
      {/* Library walls */}
      <group>
        {/* North wall */}
        <Box args={[boundarySize, 8, 1]} position={[0, 4, boundarySize / 2]}>
          <meshStandardMaterial 
            map={wallTexture}
            normalMap={normalMap}
            roughnessMap={roughnessMap}
            roughness={0.85} 
            metalness={0.05}
          />
        </Box>
        {/* South wall */}
        <Box args={[boundarySize, 8, 1]} position={[0, 4, -boundarySize / 2]}>
          <meshStandardMaterial 
            map={wallTexture}
            normalMap={normalMap}
            roughnessMap={roughnessMap}
            roughness={0.85} 
            metalness={0.05}
          />
        </Box>
        {/* East wall */}
        <Box args={[1, 8, boundarySize]} position={[boundarySize / 2, 4, 0]}>
          <meshStandardMaterial 
            map={wallTexture}
            normalMap={normalMap}
            roughnessMap={roughnessMap}
            roughness={0.85} 
            metalness={0.05}
          />
        </Box>
        {/* West wall */}
        <Box args={[1, 8, boundarySize]} position={[-boundarySize / 2, 4, 0]}>
          <meshStandardMaterial 
            map={wallTexture}
            normalMap={normalMap}
            roughnessMap={roughnessMap}
            roughness={0.85} 
            metalness={0.05}
          />
        </Box>
      </group>
      
      {/* Cozy Wooden Roof */}
      <group>
        {/* Main roof surface - at wall height */}
        <Plane args={[boundarySize + 4, boundarySize + 4]} rotation={[-Math.PI / 2, 0, 0]} position={[0, 8, 0]}>
          <meshStandardMaterial 
            map={roofTexture}
            normalMap={normalMap}
            roughnessMap={roughnessMap}
            color="#7A6B4F"
            roughness={0.8}
            metalness={0.02}
            side={THREE.DoubleSide}
          />
        </Plane>
        
        {/* Exposed wooden beams for authentic look */}
        {Array.from({ length: 6 }, (_, i) => (
          <Box 
            key={`roof-beam-${i}`}
            args={[boundarySize + 2, 0.4, 0.6]} 
            position={[0, 7.8, (i - 2.5) * 8]}
          >
            <meshStandardMaterial 
              color="#5D4E37"
              roughness={0.9} 
              metalness={0.02}
            />
          </Box>
        ))}
        
        {/* Cross beams for structural detail */}
        {Array.from({ length: 4 }, (_, i) => (
          <Box 
            key={`cross-beam-${i}`}
            args={[0.4, 0.4, boundarySize]} 
            position={[(i - 1.5) * 12, 7.9, 0]}
          >
            <meshStandardMaterial 
              color="#6B4E3D"
              roughness={0.85} 
              metalness={0.02}
            />
          </Box>
        ))}
        
        {/* Corner support posts */}
        {[
          [boundarySize/2 - 1, 4, boundarySize/2 - 1],
          [-boundarySize/2 + 1, 4, boundarySize/2 - 1],
          [boundarySize/2 - 1, 4, -boundarySize/2 + 1],
          [-boundarySize/2 + 1, 4, -boundarySize/2 + 1]
        ].map((position, i) => (
          <Box 
            key={`support-post-${i}`}
            args={[0.6, 8, 0.6]} 
            position={position as [number, number, number]}
          >
            <meshStandardMaterial 
              color="#7A6B4F"
              roughness={0.9} 
              metalness={0.02}
            />
          </Box>
        ))}
        
        {/* Corner Chandeliers */}
        {Array.from({ length: 4 }, (_, i) => {
          const row = Math.floor(i / 2);
          const col = i % 2;
          const x = (col - 0.5) * 20;
          const z = (row - 0.5) * 20;
          
          return (
            <group key={`chandelier-${i}`}>
              {/* Chandelier chain */}
              <Box args={[0.08, 1.2, 0.08]} position={[x, 7.4, z]}>
                <meshStandardMaterial color="#B8860B" metalness={0.8} roughness={0.2} />
              </Box>
              
              {/* Central ornate body */}
              <mesh position={[x, 6.5, z]}>
                <cylinderGeometry args={[0.3, 0.4, 0.8, 8]} />
                <meshStandardMaterial 
                  color="#DAA520" 
                  metalness={0.9}
                  roughness={0.1}
                />
              </mesh>
              
              {/* Simplified chandelier arms - only 4 arms */}
              {Array.from({ length: 4 }, (_, armIndex) => {
                const angle = (armIndex / 4) * Math.PI * 2;
                const armX = x + Math.cos(angle) * 0.8;
                const armZ = z + Math.sin(angle) * 0.8;
                
                return (
                  <group key={`arm-${armIndex}`}>
                    {/* Candle/bulb only - no individual arms for performance */}
                    <mesh position={[armX, 6.3, armZ]}>
                      <cylinderGeometry args={[0.08, 0.08, 0.3]} />
                      <meshStandardMaterial 
                        color="#FFF8DC" 
                        emissive="#FFE4B5"
                        emissiveIntensity={0.4}
                      />
                    </mesh>
                  </group>
                );
              })}
              
              
              {/* Enhanced chandelier light to illuminate the entire room */}
              <pointLight 
                position={[x, 6.5, z]} 
                intensity={10.0} 
                color="#FFE4B5"
                distance={35}
                decay={1.0}
                castShadow
              />
            </group>
          );
        })}
        
        {/* Central Chandelier - Larger and more ornate */}
        <group key="central-chandelier">
          {/* Chandelier chain */}
          <Box args={[0.12, 1.5, 0.12]} position={[0, 7.25, 0]}>
            <meshStandardMaterial color="#B8860B" metalness={0.8} roughness={0.2} />
          </Box>
          
          {/* Central ornate body - larger */}
          <mesh position={[0, 6.5, 0]}>
            <cylinderGeometry args={[0.4, 0.5, 1.0, 8]} />
            <meshStandardMaterial 
              color="#DAA520" 
              metalness={0.9}
              roughness={0.1}
            />
          </mesh>
          
          {/* More arms for the central chandelier - 6 arms */}
          {Array.from({ length: 6 }, (_, armIndex) => {
            const angle = (armIndex / 6) * Math.PI * 2;
            const armX = Math.cos(angle) * 1.0;
            const armZ = Math.sin(angle) * 1.0;
            
            return (
              <group key={`center-arm-${armIndex}`}>
                {/* Candle/bulb */}
                <mesh position={[armX, 6.2, armZ]}>
                  <cylinderGeometry args={[0.1, 0.1, 0.4]} />
                  <meshStandardMaterial 
                    color="#FFF8DC" 
                    emissive="#FFE4B5"
                    emissiveIntensity={0.5}
                  />
                </mesh>
              </group>
            );
          })}
          
          {/* Central chandelier light - brightest */}
          <pointLight 
            position={[0, 6.5, 0]} 
            intensity={15.0} 
            color="#FFE4B5"
            distance={45}
            decay={0.8}
            castShadow
          />
        </group>
      </group>
    </group>
  );
}

function Scene({ onOpenLibrarianChat }: { onOpenLibrarianChat: () => void }) {
  const { camera, gl } = useThree();
  const shelves = useShelves();
  const notes = useNotes();
  const { selectNote, openEditor, deleteNote } = useAppStore();

  // Reach distance for interaction (in units)
  const REACH_DISTANCE = 5;

  // State for out-of-reach feedback
  const [outOfReachMessage, setOutOfReachMessage] = React.useState<string | null>(null);

  // Raycasting for crosshair selection
  const raycaster = useRef(new THREE.Raycaster());
  const intersectableObjects = useRef<THREE.Object3D[]>([]);

  const handleCrosshairClick = useCallback(() => {
    // Cast ray from center of screen (crosshair position)
    raycaster.current.setFromCamera(new THREE.Vector2(0, 0), camera);
    
    const intersects = raycaster.current.intersectObjects(intersectableObjects.current, true);
    
    if (intersects.length > 0) {
      const intersected = intersects[0];
      const intersectedObject = intersected.object;
      
      // Calculate distance from camera to the intersected point
      const distance = camera.position.distanceTo(intersected.point);
      
      // Check if the object is within reach
      if (distance > REACH_DISTANCE) {
        // Object is too far away - provide feedback
        setOutOfReachMessage(`Too far away! Move closer (${distance.toFixed(1)}/${REACH_DISTANCE} units)`);
        // Clear message after 2 seconds
        setTimeout(() => setOutOfReachMessage(null), 2000);
        return;
      }
      
      // Find the note or shelf data from the intersected object
      const noteId = intersectedObject.userData?.noteId;
      const shelfId = intersectedObject.userData?.shelfId;
      const deskId = intersectedObject.userData?.deskId;
      
      if (noteId) {
        selectNote(noteId);
        openEditor(noteId);
      } else if (shelfId) {
        console.log('Selected shelf:', shelfId);
      } else if (deskId === 'librarian-desk') {
        // Open librarian chat when clicking on the librarian desk
        onOpenLibrarianChat();
      }
    }
  }, [camera, selectNote, openEditor, onOpenLibrarianChat]);

  // Handle delete key for selected note
  const handleDeleteNote = useCallback((event: KeyboardEvent) => {
    // Only trigger if not typing in an input field
    if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) {
      return;
    }

    if (event.key === 'Delete' || event.key === 'Backspace') {
      // Cast ray from crosshair to find what we're looking at
      raycaster.current.setFromCamera(new THREE.Vector2(0, 0), camera);
      const intersects = raycaster.current.intersectObjects(intersectableObjects.current, true);
      
      if (intersects.length > 0) {
        const intersectedObject = intersects[0].object;
        const noteId = intersectedObject.userData?.noteId;
        
        if (noteId) {
          const distance = camera.position.distanceTo(intersects[0].point);
          if (distance <= REACH_DISTANCE) {
            deleteNote(noteId);
            console.log('Deleted note:', noteId);
          } else {
            setOutOfReachMessage(`Too far to delete! Move closer (${distance.toFixed(1)}/${REACH_DISTANCE} units)`);
            setTimeout(() => setOutOfReachMessage(null), 2000);
          }
        }
      }
    }
  }, [camera, deleteNote]);

  // Add click listener for crosshair selection
  React.useEffect(() => {
    const handleClick = () => {
      // Only handle clicks when pointer is locked (in first-person mode)
      if (document.pointerLockElement === gl.domElement) {
        handleCrosshairClick();
      }
    };

    gl.domElement.addEventListener('click', handleClick);
    
    // Add delete key listener
    document.addEventListener('keydown', handleDeleteNote);
    
    return () => {
      gl.domElement.removeEventListener('click', handleClick);
      document.removeEventListener('keydown', handleDeleteNote);
    };
  }, [gl.domElement, handleCrosshairClick, handleDeleteNote]);


  // Group notes by shelf - FORCE all notes to the default shelf for now
  const notesByShelf = React.useMemo(() => {
    const grouped: { [shelfId: string]: any[] } = {};
    shelves.forEach(shelf => {
      // For debugging: assign ALL notes to the first shelf
      if (shelf.id === 'default-shelf') {
        grouped[shelf.id] = notes; // Assign all notes to default shelf
        console.log(`FORCED: Shelf ${shelf.id} now has ${notes.length} notes:`, notes.map(n => n.title));
      } else {
        grouped[shelf.id] = [];
      }
    });
    console.log('All shelves:', shelves);
    console.log('All notes:', notes);
    console.log('Forced notes by shelf:', grouped);
    return grouped;
  }, [shelves, notes]);

  // Get floating notes (not assigned to any shelf) - FORCE empty for now
  const floatingNotes: any[] = React.useMemo(() => {
    // Force no floating notes since we're assigning all to default shelf
    console.log('FORCED: No floating notes');
    return [];
  }, [shelves, notes]);

  return (
    <>
      {/* Only chandelier lights remain - all other lighting removed */}

      {/* Wooden Floor */}
      <WoodenFloor boundarySize={30} />

      {/* Shelves */}
      {shelves.map(shelf => (
        <Shelf
          key={shelf.id}
          shelf={shelf}
          notes={notesByShelf[shelf.id] || []}
          registerObject={(obj) => intersectableObjects.current.push(obj)}
        />
      ))}

      {/* Floating Notes */}
      {floatingNotes.map(note => (
        <FloatingNote 
          key={note.id} 
          note={note} 
          registerObject={(obj) => intersectableObjects.current.push(obj)}
        />
      ))}

      {/* Camera Controls */}
      <WASDControls 
        moveSpeed={3} 
        lookSpeed={0.002} 
        floorHeight={0}
        playerHeight={1.8}
        gravity={12}
        jumpForce={5}
        boundarySize={28}
      />

      {/* Librarian Booth */}
      <LibrarianBooth registerObject={(obj) => intersectableObjects.current.push(obj)} />

      {/* Out of reach message */}
      {outOfReachMessage && (
        <Text
          position={[0, 10, -5]}
          fontSize={0.5}
          color="#ff4444"
          anchorX="center"
          anchorY="middle"
          maxWidth={10}
        >
          {outOfReachMessage}
        </Text>
      )}
    </>
  );
}


// Main Library3D Component
export default function Library3D() {
  const shelves = useShelves();
  const notes = useNotes();
  const { createNote, createShelf } = useAppStore();
  const [showFloorPlan, setShowFloorPlan] = useState(false);
  const [showGameOverlay, setShowGameOverlay] = useState(false);
  const [showLibrarianChat, setShowLibrarianChat] = useState(false);

  const handleCreateNote = () => {
    createNote({
      title: `Note ${notes.length + 1}`,
      content: '# New Note\n\nStart writing your thoughts here...',
      tags: [],
      position: { 
        x: (Math.random() - 0.5) * 10, 
        y: 2, 
        z: (Math.random() - 0.5) * 10 
      },
    });
  };

  const handleCreateShelf = () => {
    createShelf({
      name: `Shelf ${shelves.length + 1}`,
      position: { 
        x: shelves.length * 6, 
        y: 0, 
        z: 0 
      },
      rotation: { x: 0, y: 0, z: 0 },
      notes: [],
    });
  };

  // Keyboard shortcuts for creating notes, shelves, reorganize mode, and ESC overlay
  React.useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Only trigger if not typing in an input field
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) {
        return;
      }

      if (event.key === 'Escape') {
        setShowGameOverlay(prev => !prev);
      } else if (event.key.toLowerCase() === 'n') {
        handleCreateNote();
      } else if (event.key.toLowerCase() === 'm') {
        handleCreateShelf();
      } else if (event.key.toLowerCase() === 'r') {
        setShowFloorPlan(prev => !prev);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [notes.length, shelves.length]);

  return (
    <div className="h-screen w-full relative">
      {/* 3D Canvas */}
      <Canvas
        camera={{ position: [0, 3, 8], fov: 60 }}
        className="bg-gradient-to-b from-gray-800 to-gray-900"
      >
        <Suspense fallback={null}>
          <Scene onOpenLibrarianChat={() => setShowLibrarianChat(true)} />
        </Suspense>
      </Canvas>

      {/* UI Overlay */}
      <div className="absolute top-4 left-4 space-y-2">
        <button
          onClick={handleCreateNote}
          className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
        >
          Create Note
        </button>
        <button
          onClick={handleCreateShelf}
          className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
        >
          Create Shelf
        </button>
        <button
          onClick={() => setShowFloorPlan(true)}
          className="bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
        >
          Floor Plan View
        </button>
        <button
          onClick={() => setShowLibrarianChat(true)}
          className="bg-amber-600 hover:bg-amber-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
        >
          📚 Ask Librarian
        </button>
      </div>

      {/* Crosshair Pointer */}
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 pointer-events-none">
        <div className="relative">
          {/* Horizontal line */}
          <div className="absolute w-6 h-0.5 bg-white opacity-80 -translate-x-1/2 -translate-y-1/4 shadow-lg"></div>
          {/* Vertical line */}
          <div className="absolute w-0.5 h-6 bg-white opacity-80 -translate-x-1/4 -translate-y-1/2 shadow-lg"></div>
          {/* Center dot */}
          <div className="absolute w-1 h-1 bg-white opacity-90 rounded-full -translate-x-1/2 -translate-y-1/2 shadow-lg"></div>
        </div>
      </div>

      {/* Info Panel */}
      <div className="absolute bottom-4 right-4 bg-black bg-opacity-50 text-white p-4 rounded-md">
        <div className="text-sm text-gray-300 space-y-1">
          <div>📚 Notes: {notes.length}</div>
          <div>📖 Shelves: {shelves.length}</div>
          <div className="mt-2 text-xs text-gray-400">
            <div>• Click to interact with notes</div>
            <div>• WASD to move, Space to jump</div>
            <div>• N: Create note, M: Create shelf</div>
            <div>• R: Open floor plan view</div>
            <div>• Click librarian desk to ask questions</div>
          </div>
        </div>
      </div>

      {/* Floor Plan View Modal */}
      {showFloorPlan && (
        <FloorPlanView onClose={() => setShowFloorPlan(false)} />
      )}

      {/* Game Overlay (ESC Menu) */}
      <GameOverlay 
        isVisible={showGameOverlay} 
        onClose={() => setShowGameOverlay(false)} 
      />

      {/* Librarian Chat */}
      <LibrarianChat 
        isOpen={showLibrarianChat} 
        onClose={() => setShowLibrarianChat(false)} 
      />

      {/* Note Editor */}
      <NoteEditor />
    </div>
  );
}
