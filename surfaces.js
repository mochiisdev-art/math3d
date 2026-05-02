import * as THREE from 'three';

export function createSurfaceScene(scene, controlContainer) {
  const objects = [];
  
  const axesHelper = new THREE.AxesHelper(15);
  scene.add(axesHelper);
  objects.push(axesHelper);

  const gridHelper = new THREE.GridHelper(30, 30, 0x06b6d4, 0x1e293b);
  scene.add(gridHelper);
  objects.push(gridHelper);

  const material = new THREE.MeshPhysicalMaterial({
    color: 0x06b6d4, // cyan
    metalness: 0.2,
    roughness: 0.1,
    transmission: 0.7,
    thickness: 2.0,
    side: THREE.DoubleSide
  });

  const wireMaterial = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.3 });
  
  let currentMesh = null;
  let currentWire = null;
  let currentType = 'cone';
  
  // Params
  let radius = 3;
  let height = 6;

  function loadShape() {
    if (currentMesh) {
      scene.remove(currentMesh);
      scene.remove(currentWire);
      const index = objects.indexOf(currentMesh);
      if(index > -1) objects.splice(index, 2);
    }

    let geometry;
    switch(currentType) {
      case 'cone': 
        geometry = new THREE.ConeGeometry(radius, height, 32); 
        break;
      case 'cylinder': 
        geometry = new THREE.CylinderGeometry(radius, radius, height, 32); 
        break;
      case 'sphere': 
        geometry = new THREE.SphereGeometry(radius, 32, 32); 
        break;
    }

    currentMesh = new THREE.Mesh(geometry, material);
    currentMesh.userData.autoRotate = true;
    
    const edges = new THREE.EdgesGeometry(geometry);
    currentWire = new THREE.LineSegments(edges, wireMaterial);
    currentWire.userData.autoRotate = true;

    scene.add(currentMesh);
    scene.add(currentWire);
    
    objects.push(currentMesh, currentWire);
    updateCalculations();
  }

  function updateCalculations() {
    let resultHTML = "";
    if (currentType === 'cone') {
      const l = Math.sqrt(radius*radius + height*height);
      const Sxq = Math.PI * radius * l;
      const V = (1/3) * Math.PI * radius * radius * height;
      resultHTML = `
        <b>Đường sinh (l):</b> ${l.toFixed(2)}<br>
        <b>S xung quanh:</b> ${Sxq.toFixed(2)}<br>
        <b>Thể tích (V):</b> ${V.toFixed(2)}
      `;
    } else if (currentType === 'cylinder') {
      const Sxq = 2 * Math.PI * radius * height;
      const V = Math.PI * radius * radius * height;
      resultHTML = `
        <b>S xung quanh:</b> ${Sxq.toFixed(2)}<br>
        <b>Thể tích (V):</b> ${V.toFixed(2)}
      `;
    } else if (currentType === 'sphere') {
      const S = 4 * Math.PI * radius * radius;
      const V = (4/3) * Math.PI * Math.pow(radius, 3);
      resultHTML = `
        <b>S mặt cầu:</b> ${S.toFixed(2)}<br>
        <b>Thể tích (V):</b> ${V.toFixed(2)}
      `;
    }
    document.getElementById('surface-calc').innerHTML = resultHTML;
  }

  controlContainer.innerHTML = `
    <div class="control-group">
      <label>Khối tròn xoay:</label>
      <select id="surface-select">
        <option value="cone">Mặt Nón (Cone)</option>
        <option value="cylinder">Mặt Trụ (Cylinder)</option>
        <option value="sphere">Mặt Cầu (Sphere)</option>
      </select>
    </div>
    <div class="control-group">
      <label>Bán kính (R): <span id="val-r">${radius}</span></label>
      <input type="range" id="input-r" min="1" max="8" value="${radius}" step="0.5">
    </div>
    <div class="control-group" id="height-control">
      <label>Chiều cao (h): <span id="val-h">${height}</span></label>
      <input type="range" id="input-h" min="1" max="10" value="${height}" step="0.5">
    </div>
    <div class="math-formula" style="margin-top: 10px; margin-bottom: 0;" id="surface-calc">
    </div>
  `;

  loadShape();

  document.getElementById('surface-select').addEventListener('change', (e) => {
    currentType = e.target.value;
    if (currentType === 'sphere') {
      document.getElementById('height-control').style.display = 'none';
    } else {
      document.getElementById('height-control').style.display = 'flex';
    }
    loadShape();
  });

  document.getElementById('input-r').addEventListener('input', (e) => {
    radius = parseFloat(e.target.value);
    document.getElementById('val-r').innerText = radius;
    loadShape();
  });

  document.getElementById('input-h').addEventListener('input', (e) => {
    height = parseFloat(e.target.value);
    document.getElementById('val-h').innerText = height;
    loadShape();
  });

  return objects;
}
