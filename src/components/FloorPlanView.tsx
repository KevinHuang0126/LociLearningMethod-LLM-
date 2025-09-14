import React, { useState, useRef, useCallback } from 'react';
import { useShelves, useAppStore } from '../store';

interface FloorPlanViewProps {
  onClose: () => void;
}

interface DragState {
  isDragging: boolean;
  shelfId: string | null;
  offset: { x: number; y: number };
}

export function FloorPlanView({ onClose }: FloorPlanViewProps) {
  const shelves = useShelves();
  const { updateShelf } = useAppStore();
  const [dragState, setDragState] = useState<DragState>({
    isDragging: false,
    shelfId: null,
    offset: { x: 0, y: 0 }
  });
  const containerRef = useRef<HTMLDivElement>(null);

  // Convert 3D world coordinates to 2D floor plan coordinates
  const worldTo2D = useCallback((worldX: number, worldZ: number) => {
    const scale = 10; // 10 pixels per world unit
    const centerX = 300; // Center of 600px width
    const centerY = 300; // Center of 600px height
    
    return {
      x: centerX + (worldX * scale),
      y: centerY + (worldZ * scale)
    };
  }, []);

  // Convert 2D floor plan coordinates back to 3D world coordinates
  const twoDToWorld = useCallback((x2D: number, y2D: number) => {
    const scale = 10;
    const centerX = 300;
    const centerY = 300;
    
    return {
      x: (x2D - centerX) / scale,
      z: (y2D - centerY) / scale
    };
  }, []);

  const handleMouseDown = useCallback((event: React.MouseEvent, shelfId: string) => {
    event.preventDefault();
    const rect = event.currentTarget.getBoundingClientRect();
    const containerRect = containerRef.current?.getBoundingClientRect();
    
    if (containerRect) {
      setDragState({
        isDragging: true,
        shelfId,
        offset: {
          x: event.clientX - rect.left - rect.width / 2,
          y: event.clientY - rect.top - rect.height / 2
        }
      });
    }
  }, []);

  const handleMouseMove = useCallback((event: React.MouseEvent) => {
    if (!dragState.isDragging || !dragState.shelfId || !containerRef.current) return;

    const containerRect = containerRef.current.getBoundingClientRect();
    const x = event.clientX - containerRect.left - dragState.offset.x;
    const y = event.clientY - containerRect.top - dragState.offset.y;

    // Convert to world coordinates and constrain to library bounds
    const worldCoords = twoDToWorld(x, y);
    const constrainedX = Math.max(-12, Math.min(12, worldCoords.x));
    const constrainedZ = Math.max(-12, Math.min(12, worldCoords.z));

    // Update shelf position in store
    updateShelf(dragState.shelfId, {
      position: {
        x: constrainedX,
        y: 0,
        z: constrainedZ
      }
    });
  }, [dragState, twoDToWorld, updateShelf]);

  const handleMouseUp = useCallback(() => {
    setDragState({
      isDragging: false,
      shelfId: null,
      offset: { x: 0, y: 0 }
    });
  }, []);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-4xl w-full mx-4">
        {/* Header */}
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-gray-800">Library Floor Plan - Reorganize Shelves</h2>
          <button
            onClick={onClose}
            className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-md transition-colors"
          >
            Back to 3D View
          </button>
        </div>

        {/* Instructions */}
        <div className="mb-4 p-3 bg-blue-50 rounded-md border border-blue-200">
          <p className="text-sm text-blue-800">
            <strong>Instructions:</strong> Drag and drop the shelf icons to reorganize your library layout. 
            Changes are saved automatically and will be reflected in the 3D view.
          </p>
        </div>

        {/* Floor Plan Container */}
        <div className="flex justify-center">
          <div
            ref={containerRef}
            className="relative bg-gray-100 border-2 border-gray-300 rounded-lg"
            style={{ width: '600px', height: '600px' }}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
          >
            {/* Grid lines for reference */}
            <svg className="absolute inset-0 pointer-events-none" width="600" height="600">
              {/* Vertical grid lines */}
              {Array.from({ length: 13 }, (_, i) => (
                <line
                  key={`v-${i}`}
                  x1={i * 50}
                  y1={0}
                  x2={i * 50}
                  y2={600}
                  stroke="#e5e7eb"
                  strokeWidth="1"
                />
              ))}
              {/* Horizontal grid lines */}
              {Array.from({ length: 13 }, (_, i) => (
                <line
                  key={`h-${i}`}
                  x1={0}
                  y1={i * 50}
                  x2={600}
                  y2={i * 50}
                  stroke="#e5e7eb"
                  strokeWidth="1"
                />
              ))}
              {/* Center lines */}
              <line x1={300} y1={0} x2={300} y2={600} stroke="#9ca3af" strokeWidth="2" />
              <line x1={0} y1={300} x2={600} y2={300} stroke="#9ca3af" strokeWidth="2" />
            </svg>

            {/* Room boundaries */}
            <div className="absolute inset-4 border-4 border-gray-600 rounded-md bg-gray-50 bg-opacity-50">
              {/* Room label */}
              <div className="absolute top-2 left-2 text-xs text-gray-600 font-medium">
                Library Room (28×28 units)
              </div>
            </div>

            {/* Librarian Booth */}
            <div
              className="absolute bg-amber-600 border-2 border-amber-700 rounded-md flex items-center justify-center"
              style={{
                left: worldTo2D(12, 12).x - 20,
                top: worldTo2D(12, 12).y - 15,
                width: '40px',
                height: '30px'
              }}
            >
              <span className="text-xs text-white font-bold">📚</span>
            </div>

            {/* Shelves */}
            {shelves.map((shelf) => {
              const position2D = worldTo2D(shelf.position.x, shelf.position.z);
              const isBeingDragged = dragState.shelfId === shelf.id;
              
              return (
                <div
                  key={shelf.id}
                  className={`absolute bg-blue-500 border-2 border-blue-600 rounded-md cursor-move flex items-center justify-center transition-all ${
                    isBeingDragged 
                      ? 'bg-blue-600 shadow-lg scale-110 z-10' 
                      : 'hover:bg-blue-400 hover:shadow-md'
                  }`}
                  style={{
                    left: position2D.x - 20,
                    top: position2D.y - 10,
                    width: '40px',
                    height: '20px'
                  }}
                  onMouseDown={(e) => handleMouseDown(e, shelf.id)}
                  title={`${shelf.name} (${shelf.position.x.toFixed(1)}, ${shelf.position.z.toFixed(1)})`}
                >
                  <span className="text-xs text-white font-bold">📖</span>
                </div>
              );
            })}

            {/* Coordinate labels */}
            <div className="absolute bottom-2 left-2 text-xs text-gray-500">
              (-12, -12)
            </div>
            <div className="absolute bottom-2 right-2 text-xs text-gray-500">
              (12, -12)
            </div>
            <div className="absolute top-2 left-2 text-xs text-gray-500">
              (-12, 12)
            </div>
            <div className="absolute top-2 right-2 text-xs text-gray-500">
              (12, 12)
            </div>
            <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 text-xs text-gray-500">
              (0, -12)
            </div>
            <div className="absolute top-2 left-1/2 transform -translate-x-1/2 text-xs text-gray-500">
              (0, 12)
            </div>
            <div className="absolute top-1/2 left-2 transform -translate-y-1/2 text-xs text-gray-500 -rotate-90">
              (-12, 0)
            </div>
            <div className="absolute top-1/2 right-2 transform -translate-y-1/2 text-xs text-gray-500 rotate-90">
              (12, 0)
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="mt-4 text-center text-sm text-gray-600">
          <p>Total Shelves: {shelves.length} | Drag shelves to reposition them</p>
        </div>
      </div>
    </div>
  );
}
