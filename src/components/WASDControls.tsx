import { useRef, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useAppStore } from '../store';

interface WASDControlsProps {
  moveSpeed?: number;
  lookSpeed?: number;
  enabled?: boolean;
  floorHeight?: number;
  playerHeight?: number;
  gravity?: number;
  jumpForce?: number;
  boundarySize?: number;
}

export default function WASDControls({ 
  moveSpeed = 3, 
  lookSpeed = 0.002, 
  enabled = true,
  floorHeight = 0,
  playerHeight = 1.8,
  gravity = 12,
  jumpForce = 5,
  boundarySize = 50
}: WASDControlsProps) {
  const { camera, gl } = useThree();
  const { cameraPosition, cameraRotation, updateCameraPosition, updateCameraRotation } = useAppStore();
  const keysPressed = useRef<{ [key: string]: boolean }>({});
  const mouseMovement = useRef({ x: 0, y: 0 });
  const isPointerLocked = useRef(false);
  const lastSaveTime = useRef(0);
  
  // Camera rotation state
  const euler = useRef(new THREE.Euler(0, 0, 0, 'YXZ'));
  const velocity = useRef(new THREE.Vector3());
  
  // Initialize camera position and rotation from store
  useEffect(() => {
    if (cameraPosition && camera) {
      camera.position.set(cameraPosition.x, cameraPosition.y, cameraPosition.z);
    }
    if (cameraRotation && camera) {
      euler.current.set(cameraRotation.x, cameraRotation.y, cameraRotation.z, 'YXZ');
      camera.quaternion.setFromEuler(euler.current);
    }
  }, [cameraPosition, cameraRotation, camera]);
  
  // Gravity and jumping state
  const verticalVelocity = useRef(0);
  const isGrounded = useRef(true);
  const wasSpacePressed = useRef(false);

  useEffect(() => {
    if (!enabled) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      keysPressed.current[event.code] = true;
    };

    const handleKeyUp = (event: KeyboardEvent) => {
      keysPressed.current[event.code] = false;
    };

    const handleMouseMove = (event: MouseEvent) => {
      if (!isPointerLocked.current) return;
      
      mouseMovement.current.x = event.movementX || 0;
      mouseMovement.current.y = event.movementY || 0;
    };

    const handlePointerLockChange = () => {
      isPointerLocked.current = document.pointerLockElement === gl.domElement;
    };

    const handleClick = () => {
      if (!isPointerLocked.current) {
        gl.domElement.requestPointerLock();
      }
    };

    // Add event listeners
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('keyup', handleKeyUp);
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('pointerlockchange', handlePointerLockChange);
    gl.domElement.addEventListener('click', handleClick);

    // Cleanup
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('keyup', handleKeyUp);
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('pointerlockchange', handlePointerLockChange);
      gl.domElement.removeEventListener('click', handleClick);
    };
  }, [enabled, gl.domElement]);

  useFrame((_, delta) => {
    if (!enabled) return;

    // Handle mouse look
    if (isPointerLocked.current) {
      euler.current.setFromQuaternion(camera.quaternion);
      euler.current.y -= mouseMovement.current.x * lookSpeed;
      euler.current.x -= mouseMovement.current.y * lookSpeed;
      euler.current.x = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, euler.current.x));
      camera.quaternion.setFromEuler(euler.current);
      
      // Reset mouse movement
      mouseMovement.current.x = 0;
      mouseMovement.current.y = 0;
    }

    // Handle WASD movement (horizontal only)
    velocity.current.set(0, 0, 0);

    if (keysPressed.current['KeyW']) {
      velocity.current.z += 1;
    }
    if (keysPressed.current['KeyS']) {
      velocity.current.z -= 1;
    }
    if (keysPressed.current['KeyA']) {
      velocity.current.x -= 1;
    }
    if (keysPressed.current['KeyD']) {
      velocity.current.x += 1;
    }

    // Handle jumping
    const spacePressed = keysPressed.current['Space'];
    if (spacePressed && !wasSpacePressed.current && isGrounded.current) {
      verticalVelocity.current = jumpForce;
      isGrounded.current = false;
    }
    wasSpacePressed.current = spacePressed;

    // Apply gravity (always, regardless of grounded state for consistent physics)
    verticalVelocity.current -= gravity * delta;

    // Calculate new position
    let newPosition = camera.position.clone();

    // Apply horizontal movement (constrained to XZ plane only)
    if (velocity.current.length() > 0) {
      velocity.current.normalize();
      velocity.current.multiplyScalar(moveSpeed * delta);
      
      // Create horizontal-only movement by projecting onto XZ plane
      const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
      const right = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion);
      
      // Remove Y component to keep movement horizontal
      forward.y = 0;
      right.y = 0;
      forward.normalize();
      right.normalize();
      
      // Apply movement in world space XZ plane only
      const horizontalMovement = new THREE.Vector3();
      horizontalMovement.addScaledVector(forward, velocity.current.z);
      horizontalMovement.addScaledVector(right, velocity.current.x);
      
      newPosition.add(horizontalMovement);
    }

    // Apply vertical movement (gravity/jumping) - always in world Y direction
    newPosition.y += verticalVelocity.current * delta;

    // Apply floor collision
    const minY = floorHeight + playerHeight;
    if (newPosition.y <= minY) {
      newPosition.y = minY;
      verticalVelocity.current = 0;
      isGrounded.current = true;
    }

    // Apply boundary constraints (invisible walls)
    const halfBoundary = boundarySize / 2;
    newPosition.x = Math.max(-halfBoundary, Math.min(halfBoundary, newPosition.x));
    newPosition.z = Math.max(-halfBoundary, Math.min(halfBoundary, newPosition.z));
    
    // Collision detection for objects
    const currentPos = camera.position;
    
    // Librarian desk collision detection
    // Desk is at position [12, 0, 12] with rotation 135 degrees and size [4, 1.5, 2]
    const deskCenterX = 12;
    const deskCenterZ = 12;
    const deskHalfWidth = 2.5; // Extended collision box for safety
    const deskHalfDepth = 2.5;
    
    // Check if new position would collide with desk
    if (newPosition.x >= deskCenterX - deskHalfWidth && 
        newPosition.x <= deskCenterX + deskHalfWidth &&
        newPosition.z >= deskCenterZ - deskHalfDepth && 
        newPosition.z <= deskCenterZ + deskHalfDepth &&
        newPosition.y <= 3) { // Only check collision at desk height
      
      // Check which axis to block
      if (Math.abs(newPosition.x - currentPos.x) > Math.abs(newPosition.z - currentPos.z)) {
        // Block X movement
        newPosition.x = currentPos.x;
      } else {
        // Block Z movement  
        newPosition.z = currentPos.z;
      }
    }
    
    // Comprehensive shelf collision detection
    // Shelf components: 3 horizontal layers (4.1×1.1), back panel (4×0.2), side supports (0.2×1.2)
    const shelf = { x: 0, z: 0 }; // Shelf position
    
    // Main shelf collision box - covers all horizontal layers and extends to back panel
    const shelfHalfWidth = 2.1; // Half of 4.1 width + small buffer
    const shelfFullDepth = 0.75; // From front edge to back panel (1.1/2 + 0.65 back panel offset)
    
    // Check collision with main shelf volume
    if (newPosition.x >= shelf.x - shelfHalfWidth && 
        newPosition.x <= shelf.x + shelfHalfWidth &&
        newPosition.z >= shelf.z - shelfFullDepth && 
        newPosition.z <= shelf.z + 0.6 && // Front edge buffer
        newPosition.y <= 4) { // Check collision up to shelf height
      
      // Check which axis to block
      if (Math.abs(newPosition.x - currentPos.x) > Math.abs(newPosition.z - currentPos.z)) {
        // Block X movement
        newPosition.x = currentPos.x;
      } else {
        // Block Z movement  
        newPosition.z = currentPos.z;
      }
    }
    
    // Additional collision for side supports (extend beyond main shelf width)
    if (newPosition.y <= 4) {
      // Left side support collision
      if (newPosition.x >= -2.15 && newPosition.x <= -1.95 &&
          newPosition.z >= shelf.z - 0.65 && newPosition.z <= shelf.z + 0.65) {
        newPosition.x = currentPos.x;
      }
      // Right side support collision  
      if (newPosition.x >= 1.95 && newPosition.x <= 2.15 &&
          newPosition.z >= shelf.z - 0.65 && newPosition.z <= shelf.z + 0.65) {
        newPosition.x = currentPos.x;
      }
    }
    
    // Optional: Add a height ceiling
    const maxHeight = 20; // Maximum height player can reach
    newPosition.y = Math.min(maxHeight, newPosition.y);

    camera.position.copy(newPosition);
    
    // Periodically save camera position and rotation to store (throttled to avoid excessive updates)
    const now = Date.now();
    if (now - lastSaveTime.current > 500) { // Save every 500ms
      updateCameraPosition({
        x: newPosition.x,
        y: newPosition.y,
        z: newPosition.z
      });
      
      // Save camera rotation (euler angles)
      euler.current.setFromQuaternion(camera.quaternion);
      updateCameraRotation({
        x: euler.current.x,
        y: euler.current.y,
        z: euler.current.z
      });
      
      lastSaveTime.current = now;
    }
  });

  return null;
}
