import React, { Suspense, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Text, Box, Plane } from '@react-three/drei';
import { useAppStore, useShelves, useNotes } from '../store';
import * as THREE from 'three';

// 3D Shelf Component
function Shelf({ shelf, notes }: { shelf: any; notes: any[] }) {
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
        />
      ))}
    </group>
  );
}

// 3D Note Book Component
function NoteBook({ note, position, onClick }: { 
  note: any; 
  position: [number, number, number]; 
  onClick: () => void;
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
function FloatingNote({ note }: { note: any }) {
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

// Main 3D Scene Component
function Scene() {
  const shelves = useShelves();
  const notes = useNotes();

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
      {/* Lighting */}
      <ambientLight intensity={0.4} />
      <pointLight position={[10, 10, 10]} intensity={1} />
      <pointLight position={[-10, -10, -10]} intensity={0.5} />

      {/* Environment */}
      <Plane args={[50, 50]} rotation={[-Math.PI / 2, 0, 0]} position={[0, -2, 0]}>
        <meshStandardMaterial color="#2C3E50" />
      </Plane>

      {/* Shelves */}
      {shelves.map(shelf => (
        <Shelf
          key={shelf.id}
          shelf={shelf}
          notes={notesByShelf[shelf.id] || []}
        />
      ))}

      {/* Floating Notes */}
      {floatingNotes.map(note => (
        <FloatingNote key={note.id} note={note} />
      ))}

      {/* Camera Controls */}
      <OrbitControls
        enablePan={true}
        enableZoom={true}
        enableRotate={true}
        minDistance={5}
        maxDistance={50}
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
        camera={{ position: [0, 5, 10], fov: 60 }}
        className="bg-gradient-to-b from-blue-900 to-purple-900"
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

      {/* Info Panel */}
      <div className="absolute bottom-4 right-4 bg-black bg-opacity-50 text-white p-4 rounded-md">
        <p className="text-sm">Notes: {notes.length}</p>
        <p className="text-sm">Shelves: {shelves.length}</p>
        <p className="text-xs mt-2 opacity-75">
          Click notes to edit • Drag to rotate • Scroll to zoom
        </p>
      </div>
    </div>
  );
}
