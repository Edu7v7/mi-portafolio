'use client';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Sphere, MeshDistortMaterial } from '@react-three/drei';

export default function Scene3D() {
  return (
    <Canvas camera={{ position: [0, 0, 3] }}>
      <ambientLight intensity={0.2} />
      <directionalLight position={[2, 5, 2]} intensity={1} />
      
      <Sphere args={[1, 64, 64]}>
        <MeshDistortMaterial 
          color="#3b82f6" 
          distort={0.4} 
          speed={2} 
          roughness={0.2} 
          wireframe 
        />
      </Sphere>
      
      <OrbitControls enableZoom={false} autoRotate autoRotateSpeed={1.5} />
    </Canvas>
  );
}