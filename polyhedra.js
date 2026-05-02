import * as THREE from 'three';

export function createPolyhedraScene(scene, controlContainer) {
  const objects = [];
  
  const axesHelper = new THREE.AxesHelper(15);
  scene.add(axesHelper);
  objects.push(axesHelper);

  const gridHelper = new THREE.GridHelper(30, 30, 0x8b5cf6, 0x1e293b);
  scene.add(gridHelper);
  objects.push(gridHelper);

  const material = new THREE.MeshPhysicalMaterial({
    color: 0x8b5cf6, // purple
    metalness: 0.3,
    roughness: 0.2,
    transmission: 0.6,
    thickness: 1.5,
    clearcoat: 1.0,
    side: THREE.DoubleSide
  });
  
  const wireMaterial = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5 });

  let currentMesh = null;
  let currentWire = null;
  let currentType = 'tetrahedron';
  let sideLength = 4;

  function loadShape() {
    if (currentMesh) {
      scene.remove(currentMesh);
      scene.remove(currentWire);
      const index = objects.indexOf(currentMesh);
      if(index > -1) objects.splice(index, 2);
    }

    let geometry;
    switch(currentType) {
      case 'tetrahedron': geometry = new THREE.TetrahedronGeometry(sideLength); break;
      case 'cube': geometry = new THREE.BoxGeometry(sideLength, sideLength, sideLength); break;
      case 'octahedron': geometry = new THREE.OctahedronGeometry(sideLength); break;
      case 'dodecahedron': geometry = new THREE.DodecahedronGeometry(sideLength); break;
      case 'icosahedron': geometry = new THREE.IcosahedronGeometry(sideLength); break;
      case 'prism': geometry = new THREE.CylinderGeometry(sideLength/1.5, sideLength/1.5, sideLength*1.5, 6); break;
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
    // Note: Three.js polyhedron geometries scale their radius, not exact side lengths.
    // For educational visualization, we'll map radius to side length a approximately or just calculate based on the bounding box.
    const a = sideLength; 
    let V = 0;
    if (currentType === 'cube') {
      V = Math.pow(a, 3);
      resultHTML = `<b>Thể tích Lập phương (a³):</b> ${V.toFixed(2)}`;
    } else if (currentType === 'tetrahedron') {
      // In Three.js radius R of tetrahedron relates to side a: a = R * sqrt(8/3)
      const exactA = a * Math.sqrt(8/3);
      V = (Math.pow(exactA, 3) * Math.sqrt(2)) / 12;
      resultHTML = `
        <b>Cạnh a:</b> ${exactA.toFixed(2)}<br>
        <b>Thể tích Tứ diện đều:</b> ${V.toFixed(2)}
      `;
    } else if (currentType === 'octahedron') {
      const exactA = a * Math.sqrt(2);
      V = (Math.pow(exactA, 3) * Math.sqrt(2)) / 3;
      resultHTML = `
        <b>Cạnh a:</b> ${exactA.toFixed(2)}<br>
        <b>Thể tích Bát diện đều:</b> ${V.toFixed(2)}
      `;
    } else {
      resultHTML = `<b>Kích thước tỉ lệ:</b> ${a}`;
    }

    document.getElementById('poly-calc').innerHTML = resultHTML;
  }

  controlContainer.innerHTML = `
    <div class="control-group">
      <label>Chọn khối đa diện:</label>
      <select id="poly-select">
        <option value="tetrahedron">Tứ diện đều (Loại {3;3})</option>
        <option value="cube">Hình lập phương (Loại {4;3})</option>
        <option value="octahedron">Bát diện đều (Loại {3;4})</option>
        <option value="dodecahedron">Mười hai mặt đều (Loại {5;3})</option>
        <option value="icosahedron">Hai mươi mặt đều (Loại {3;5})</option>
        <option value="prism">Lăng trụ lục giác đều</option>
      </select>
    </div>
    <div class="control-group">
      <label>Kích thước (Scale): <span id="val-side">${sideLength}</span></label>
      <input type="range" id="input-side" min="1" max="10" value="${sideLength}" step="0.5">
    </div>
    <div class="math-formula" style="margin-top: 10px; margin-bottom: 0;" id="poly-calc">
    </div>
  `;

  loadShape();

  document.getElementById('poly-select').addEventListener('change', (e) => {
    currentType = e.target.value;
    loadShape();
  });

  document.getElementById('input-side').addEventListener('input', (e) => {
    sideLength = parseFloat(e.target.value);
    document.getElementById('val-side').innerText = sideLength;
    loadShape();
  });

  return objects;
}
