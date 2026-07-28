import * as THREE from 'three';

let scene, pMaterial, lineMaterial, dustMaterial;
let currentTheme = 'dark';

export function updateBackgroundTheme(isLightMode) {
  currentTheme = isLightMode ? 'light' : 'dark';
  if (!scene) return;
  
  if (isLightMode) {
    scene.fog.color.setHex(0xf8fafc); // Light mode fog
    pMaterial.color.setHex(0x2563eb); // Darker blue nodes
    pMaterial.blending = THREE.NormalBlending; // Additive looks bad on white
    lineMaterial.blending = THREE.NormalBlending;
    dustMaterial.blending = THREE.NormalBlending;
    dustMaterial.opacity = 0.15;
  } else {
    scene.fog.color.setHex(0x060b19); // Dark mode fog
    pMaterial.color.setHex(0x3b82f6); // Cyan/blue nodes
    pMaterial.blending = THREE.AdditiveBlending;
    lineMaterial.blending = THREE.AdditiveBlending;
    dustMaterial.blending = THREE.AdditiveBlending;
    dustMaterial.opacity = 0.05;
  }
}

export function initBackground() {
  const canvas = document.querySelector('#bg-canvas');
  
  // Scene setup
  scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x060b19, 0.001); // Elegant dark midnight blue
  
  // Camera setup
  const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 1, 2000);
  camera.position.z = 400;
  
  // Renderer setup
  const renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    alpha: true,
    antialias: true,
  });
  renderer.setPixelRatio(window.devicePixelRatio);
  renderer.setSize(window.innerWidth, window.innerHeight);
  
  // Plexus setup (Network of nodes)
  const particleCount = 400;
  const maxDistance = 80;
  
  const particles = new THREE.BufferGeometry();
  const particlePositions = new Float32Array(particleCount * 3);
  const particleVelocities = [];
  
  // Create nodes and velocities
  for (let i = 0; i < particleCount; i++) {
    const i3 = i * 3;
    // Spread in a large sphere
    particlePositions[i3] = (Math.random() - 0.5) * 1000;
    particlePositions[i3+1] = (Math.random() - 0.5) * 1000;
    particlePositions[i3+2] = (Math.random() - 0.5) * 800;
    
    // Slow drifting velocity
    particleVelocities.push({
      x: (Math.random() - 0.5) * 0.4,
      y: (Math.random() - 0.5) * 0.4,
      z: (Math.random() - 0.5) * 0.4
    });
  }
  
  particles.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
  
  // Particle Material (Nodes)
  pMaterial = new THREE.PointsMaterial({
    color: 0x3b82f6,
    size: 2,
    transparent: true,
    opacity: 0.8,
    blending: THREE.AdditiveBlending
  });
  
  const particleSystem = new THREE.Points(particles, pMaterial);
  scene.add(particleSystem);
  
  // Lines setup (Connections)
  // Max possible connections is n*(n-1)/2, but we only allocate a reasonable buffer
  const segments = particleCount * particleCount;
  const positions = new Float32Array(segments * 3);
  const colors = new Float32Array(segments * 3);
  
  const lineGeometry = new THREE.BufferGeometry();
  lineGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  lineGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  
  lineMaterial = new THREE.LineBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.25, // Soft connections
    blending: THREE.AdditiveBlending
  });
  
  const linesMesh = new THREE.LineSegments(lineGeometry, lineMaterial);
  scene.add(linesMesh);
  
  // Deep space glowing background dust
  const dustGeometry = new THREE.BufferGeometry();
  const dustPosArray = new Float32Array(200 * 3);
  const dustColorArray = new Float32Array(200 * 3);
  const dustColor = new THREE.Color(0x1e3a8a); // Deep sapphire blue
  
  for(let i=0; i<200; i++) {
      dustPosArray[i*3] = (Math.random() - 0.5) * 2000;
      dustPosArray[i*3+1] = (Math.random() - 0.5) * 2000;
      dustPosArray[i*3+2] = (Math.random() - 0.5) * 2000;
      dustColorArray[i*3] = dustColor.r;
      dustColorArray[i*3+1] = dustColor.g;
      dustColorArray[i*3+2] = dustColor.b;
  }
  dustGeometry.setAttribute('position', new THREE.BufferAttribute(dustPosArray, 3));
  dustGeometry.setAttribute('color', new THREE.BufferAttribute(dustColorArray, 3));
  dustMaterial = new THREE.PointsMaterial({
      size: 150,
      vertexColors: true,
      transparent: true,
      opacity: 0.05,
      depthWrite: false,
      blending: THREE.AdditiveBlending
  });
  const dustMesh = new THREE.Points(dustGeometry, dustMaterial);
  scene.add(dustMesh);

  // Resize Handler
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
  
  // Animation Loop
  function animate() {
    requestAnimationFrame(animate);
    
    // Slow overall rotation (No mouse parallax)
    particleSystem.rotation.y -= 0.0005;
    particleSystem.rotation.x -= 0.0002;
    linesMesh.rotation.y = particleSystem.rotation.y;
    linesMesh.rotation.x = particleSystem.rotation.x;
    dustMesh.rotation.y = particleSystem.rotation.y * 0.5;
    dustMesh.rotation.x = particleSystem.rotation.x * 0.5;
    
    // Update particle positions
    const pos = particleSystem.geometry.attributes.position.array;
    for (let i = 0; i < particleCount; i++) {
        const i3 = i * 3;
        pos[i3] += particleVelocities[i].x;
        pos[i3+1] += particleVelocities[i].y;
        pos[i3+2] += particleVelocities[i].z;
        
        // Bounce off bounds gently
        if (Math.abs(pos[i3]) > 500) particleVelocities[i].x *= -1;
        if (Math.abs(pos[i3+1]) > 500) particleVelocities[i].y *= -1;
        if (Math.abs(pos[i3+2]) > 400) particleVelocities[i].z *= -1;
    }
    particleSystem.geometry.attributes.position.needsUpdate = true;
    
    // Update lines based on distance
    let vertexpos = 0;
    let colorpos = 0;
    let numConnected = 0;
    
    for (let i = 0; i < particleCount; i++) {
        for (let j = i + 1; j < particleCount; j++) {
            const dx = pos[i*3] - pos[j*3];
            const dy = pos[i*3+1] - pos[j*3+1];
            const dz = pos[i*3+2] - pos[j*3+2];
            const dist = Math.sqrt(dx*dx + dy*dy + dz*dz);
            
            if (dist < maxDistance) {
                // Calculate opacity based on distance
                const alpha = 1.0 - (dist / maxDistance);
                
                // Add line vertices
                positions[vertexpos++] = pos[i*3];
                positions[vertexpos++] = pos[i*3+1];
                positions[vertexpos++] = pos[i*3+2];
                
                positions[vertexpos++] = pos[j*3];
                positions[vertexpos++] = pos[j*3+1];
                positions[vertexpos++] = pos[j*3+2];
                
                // Dynamic color based on theme
                let r, g, b;
                if (currentTheme === 'light') {
                  r = 0.1 * alpha; // Darker blue line
                  g = 0.3 * alpha;
                  b = 0.8 * alpha;
                } else {
                  r = 0.0;
                  g = 0.8 * alpha; // Cyan/Blue gradient
                  b = 1.0 * alpha;
                }
                
                colors[colorpos++] = r; colors[colorpos++] = g; colors[colorpos++] = b;
                colors[colorpos++] = r; colors[colorpos++] = g; colors[colorpos++] = b;
                
                numConnected++;
            }
        }
    }
    
    // Tell renderer how many lines to actually draw
    lineGeometry.setDrawRange(0, numConnected * 2);
    lineGeometry.attributes.position.needsUpdate = true;
    lineGeometry.attributes.color.needsUpdate = true;
    
    // Slow overall rotation
    particleSystem.rotation.z -= 0.0005;
    linesMesh.rotation.z -= 0.0005;
    dustMesh.rotation.z += 0.0002;
    
    renderer.render(scene, camera);
  }
  
  animate();
}
