import React, { Suspense, useRef, useMemo, useCallback } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Text, Box, Plane } from '@react-three/drei';
import { useAppStore, useShelves, useNotes } from '../store';
import WASDControls from './WASDControls';
import { createWoodFloorTexture, createWoodWallTexture, createWoodNormalMap, createWoodRoughnessMap } from '../utils/textureGenerator';
import * as THREE from 'three';

// 3D Shelf Component
function Shelf({ shelf, notes, registerObject }: { shelf: any; notes: any[]; registerObject?: (obj: THREE.Object3D) => void }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const { selectNote, openEditor } = useAppStore();

  useFrame((state) => {
    if (meshRef.current) {
      // Subtle floating animation
      meshRef.current.position.y = shelf.position.y + Math.sin(state.clock.elapsedTime * 0.5) * 0.1;
    }
  });

  const handleNoteClick = (noteId: string) => {
    selectNote(noteId);
    openEditor(noteId);
  };

  // Register shelf for raycasting
  React.useEffect(() => {
    if (meshRef.current && registerObject) {
      meshRef.current.userData = { shelfId: shelf.id };
      registerObject(meshRef.current);
    }
  }, [shelf.id, registerObject]);

  return (
    <group position={[shelf.position.x, shelf.position.y, shelf.position.z]}>
      {/* Shelf Base */}
      <Box
        ref={meshRef}
        args={[4, 0.2, 1]}
        position={[0, 0, 0]}
      >
        <meshStandardMaterial color="#8B4513" />
      </Box>
      
      {/* Shelf Back */}
      <Plane
        args={[4, 2]}
        position={[0, 1, -0.5]}
      >
        <meshStandardMaterial color="#654321" side={THREE.DoubleSide} />
      </Plane>

      {/* Shelf Label */}
      <Text
        position={[0, 1.5, -0.4]}
        fontSize={0.3}
        color="white"
        anchorX="center"
        anchorY="middle"
      >
        {shelf.name}
      </Text>

      {/* Notes on Shelf */}
      {notes.map((note, index) => (
        <NoteBook
          key={note.id}
          note={note}
          position={[
            -1.5 + (index % 4) * 0.8,
            0.3,
            -0.2 + (Math.floor(index / 4) * 0.1)
          ]}
          onClick={() => handleNoteClick(note.id)}
          registerObject={registerObject}
        />
      ))}
    </group>
  );
}

// 3D Note Book Component
function NoteBook({ note, position, onClick, registerObject }: { 
  note: any; 
  position: [number, number, number]; 
  onClick: () => void;
  registerObject?: (obj: THREE.Object3D) => void;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = React.useState(false);

  useFrame(() => {
    if (meshRef.current) {
      // Hover animation
      const scale = hovered ? 1.1 : 1;
      meshRef.current.scale.lerp(new THREE.Vector3(scale, scale, scale), 0.1);
    }
  });

  // Register object for raycasting and set userData
  React.useEffect(() => {
    if (meshRef.current && registerObject) {
      meshRef.current.userData = { noteId: note.id };
      registerObject(meshRef.current);
    }
  }, [note.id, registerObject]);

  const bookColor = note.tags?.includes('important') ? '#FF6B6B' : 
                   note.tags?.includes('work') ? '#4ECDC4' : 
                   note.tags?.includes('personal') ? '#45B7D1' : '#95E1D3';

  return (
    <Box
      ref={meshRef}
      args={[0.6, 0.8, 0.1]}
      position={position}
      onClick={onClick}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      <meshStandardMaterial color={bookColor} />
      
      {/* Note Title on Book Spine */}
      <Text
        position={[0, 0, 0.06]}
        fontSize={0.08}
        color="white"
        anchorX="center"
        anchorY="middle"
        maxWidth={0.5}
      >
        {note.title}
      </Text>
    </Box>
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
        
        {/* Wall decorative elements - wooden panels */}
        {/* North wall panels */}
        {Array.from({ length: 5 }, (_, i) => (
          <Box 
            key={`north-panel-${i}`}
            args={[8, 6, 0.2]} 
            position={[(i - 2) * 10, 3, (boundarySize / 2) - 0.4]}
          >
            <meshStandardMaterial 
              map={wallTexture}
              normalMap={normalMap}
              roughnessMap={roughnessMap}
              roughness={0.75} 
              metalness={0.03}
            />
          </Box>
        ))}
        
        {/* South wall panels */}
        {Array.from({ length: 5 }, (_, i) => (
          <Box 
            key={`south-panel-${i}`}
            args={[8, 6, 0.2]} 
            position={[(i - 2) * 10, 3, (-boundarySize / 2) + 0.4]}
          >
            <meshStandardMaterial 
              map={wallTexture}
              normalMap={normalMap}
              roughnessMap={roughnessMap}
              roughness={0.75} 
              metalness={0.03}
            />
          </Box>
        ))}
        
        {/* East wall panels */}
        {Array.from({ length: 5 }, (_, i) => (
          <Box 
            key={`east-panel-${i}`}
            args={[0.2, 6, 8]} 
            position={[(boundarySize / 2) - 0.4, 3, (i - 2) * 10]}
          >
            <meshStandardMaterial 
              map={wallTexture}
              normalMap={normalMap}
              roughnessMap={roughnessMap}
              roughness={0.75} 
              metalness={0.03}
            />
          </Box>
        ))}
        
        {/* West wall panels */}
        {Array.from({ length: 5 }, (_, i) => (
          <Box 
            key={`west-panel-${i}`}
            args={[0.2, 6, 8]} 
            position={[(-boundarySize / 2) + 0.4, 3, (i - 2) * 10]}
          >
            <meshStandardMaterial 
              map={wallTexture}
              normalMap={normalMap}
              roughnessMap={roughnessMap}
              roughness={0.75} 
              metalness={0.03}
            />
          </Box>
        ))}
      </group>
    </group>
  );
}

// Main 3D Scene Component
function Scene() {
  const { camera, gl } = useThree();
  const shelves = useShelves();
  const notes = useNotes();
  const { selectNote, openEditor } = useAppStore();

  // Raycasting for crosshair selection
  const raycaster = useRef(new THREE.Raycaster());
  const intersectableObjects = useRef<THREE.Object3D[]>([]);

  const handleCrosshairClick = useCallback(() => {
    // Cast ray from center of screen (crosshair position)
    raycaster.current.setFromCamera(new THREE.Vector2(0, 0), camera);
    
    const intersects = raycaster.current.intersectObjects(intersectableObjects.current, true);
    
    if (intersects.length > 0) {
      const intersected = intersects[0].object;
      
      // Find the note or shelf data from the intersected object
      const noteId = intersected.userData?.noteId;
      const shelfId = intersected.userData?.shelfId;
      
      if (noteId) {
        selectNote(noteId);
        openEditor(noteId);
      } else if (shelfId) {
        // Handle shelf selection if needed
        console.log('Selected shelf:', shelfId);
      }
    }
  }, [camera, selectNote, openEditor]);

  // Add click listener for crosshair selection
  React.useEffect(() => {
    const handleClick = () => {
      // Only handle clicks when pointer is locked (in first-person mode)
      if (document.pointerLockElement === gl.domElement) {
        handleCrosshairClick();
      }
    };

    gl.domElement.addEventListener('click', handleClick);
    return () => gl.domElement.removeEventListener('click', handleClick);
  }, [gl.domElement, handleCrosshairClick]);

  // Group notes by shelf
  const notesByShelf = React.useMemo(() => {
    const grouped: { [shelfId: string]: any[] } = {};
    shelves.forEach(shelf => {
      grouped[shelf.id] = notes.filter(note => 
        shelf.notes.includes(note.id)
      );
    });
    return grouped;
  }, [shelves, notes]);

  // Get floating notes (not assigned to any shelf)
  const floatingNotes = React.useMemo(() => {
    const assignedNoteIds = new Set();
    shelves.forEach(shelf => {
      shelf.notes.forEach((noteId: string) => assignedNoteIds.add(noteId));
    });
    return notes.filter(note => !assignedNoteIds.has(note.id));
  }, [shelves, notes]);

  return (
    <>
      {/* Warm, cozy lighting setup */}
      <ambientLight intensity={0.4} color="#FFF8DC" /> {/* Warm ambient light */}
      
      {/* Main warm overhead lights */}
      <pointLight position={[0, 12, 0]} intensity={1.2} color="#FFE4B5" castShadow />
      <pointLight position={[15, 8, 15]} intensity={0.8} color="#FFEAA7" />
      <pointLight position={[-15, 8, -15]} intensity={0.8} color="#FFEAA7" />
      
      {/* Cozy corner lights */}
      <pointLight position={[20, 6, 0]} intensity={0.6} color="#FFD700" />
      <pointLight position={[-20, 6, 0]} intensity={0.6} color="#FFD700" />
      <pointLight position={[0, 6, 20]} intensity={0.6} color="#FFD700" />
      <pointLight position={[0, 6, -20]} intensity={0.6} color="#FFD700" />
      
      {/* Soft directional light simulating window light */}
      <directionalLight 
        position={[10, 15, 5]} 
        intensity={0.5} 
        color="#FFF8DC"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
      />

      {/* Wooden Floor */}
      <WoodenFloor boundarySize={50} />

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
        boundarySize={50}
      />
    </>
  );
}


// Main Library3D Component
export default function Library3D() {
  const { createNote, createShelf } = useAppStore();
  const notes = useNotes();
  const shelves = useShelves();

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

  return (
    <div className="h-screen w-full relative">
      {/* 3D Canvas */}
      <Canvas
        camera={{ position: [0, 3, 8], fov: 60 }}
        className="bg-gradient-to-b from-gray-800 to-gray-900"
      >
        <Suspense fallback={null}>
          <Scene />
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
        <p className="text-sm">Notes: {notes.length}</p>
        <p className="text-sm">Shelves: {shelves.length}</p>
        <p className="text-xs mt-2 opacity-75">
          Click to lock cursor • WASD to move • Mouse to look around
        </p>
        <p className="text-xs opacity-75">
          Space/Shift for up/down • Crosshair to aim • Click notes to edit
        </p>
      </div>
    </div>
  );
}
