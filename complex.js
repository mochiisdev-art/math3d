import * as THREE from 'three';

export function createComplexScene(scene, controlContainer) {
  const objects = [];
  
  // Axes
  const axesHelper = new THREE.AxesHelper(15);
  scene.add(axesHelper);
  objects.push(axesHelper);
  
  // Grid on XY plane (Complex Plane)
  const gridHelper = new THREE.GridHelper(30, 30, 0x3b82f6, 0x1e293b);
  gridHelper.rotation.x = Math.PI / 2;
  scene.add(gridHelper);
  objects.push(gridHelper);

  let z1Vec, z2Vec, sumVec;
  let a1 = 3, b1 = 4;
  let a2 = 5, b2 = -2;

  function drawVectors() {
    if (z1Vec) scene.remove(z1Vec);
    if (z2Vec) scene.remove(z2Vec);
    if (sumVec) scene.remove(sumVec);
    
    // Cleanup old objects
    [z1Vec, z2Vec, sumVec].forEach(obj => {
      const idx = objects.indexOf(obj);
      if (idx > -1) objects.splice(idx, 1);
    });

    const createArrow = (x, y, color) => {
      const dir = new THREE.Vector3(x, y, 0).normalize();
      const len = Math.sqrt(x*x + y*y);
      if (len === 0) return null;
      const arrow = new THREE.ArrowHelper(dir, new THREE.Vector3(0,0,0), len, color, 0.6, 0.6);
      scene.add(arrow);
      objects.push(arrow);
      return arrow;
    }

    z1Vec = createArrow(a1, b1, 0x8b5cf6); // Purple for z1
    z2Vec = createArrow(a2, b2, 0x06b6d4); // Cyan for z2
    
    const sumA = a1 + a2;
    const sumB = b1 + b2;
    sumVec = createArrow(sumA, sumB, 0xec4899); // Pink for sum

    const calcDiv = document.getElementById('complex-calc');
    if (calcDiv) {
      calcDiv.innerHTML = `
        <b>z₁ = ${a1} ${b1 >= 0 ? '+' : ''} ${b1}i</b> (Màu tím)<br>
        <b>z₂ = ${a2} ${b2 >= 0 ? '+' : ''} ${b2}i</b> (Màu xanh)<br>
        <b>Tổng z₁ + z₂ = ${sumA} ${sumB >= 0 ? '+' : ''} ${sumB}i</b> (Màu hồng)
      `;
    }
  }

  controlContainer.innerHTML = `
    <div class="control-group">
      <label>Phép cộng Số Phức (Vector Addition):</label>
    </div>
    
    <div style="display:flex; gap:10px; margin-top:5px;">
      <div class="control-group" style="flex:1">
        <label>z₁ Thực (a₁): <span id="val-a1">${a1}</span></label>
        <input type="range" id="in-a1" min="-10" max="10" value="${a1}">
      </div>
      <div class="control-group" style="flex:1">
        <label>z₁ Ảo (b₁): <span id="val-b1">${b1}</span></label>
        <input type="range" id="in-b1" min="-10" max="10" value="${b1}">
      </div>
    </div>
    
    <div style="display:flex; gap:10px; margin-top:5px;">
      <div class="control-group" style="flex:1">
        <label>z₂ Thực (a₂): <span id="val-a2">${a2}</span></label>
        <input type="range" id="in-a2" min="-10" max="10" value="${a2}">
      </div>
      <div class="control-group" style="flex:1">
        <label>z₂ Ảo (b₂): <span id="val-b2">${b2}</span></label>
        <input type="range" id="in-b2" min="-10" max="10" value="${b2}">
      </div>
    </div>

    <div class="math-formula" style="margin-top: 10px; margin-bottom: 0;" id="complex-calc"></div>
  `;

  drawVectors();

  ['a1','b1','a2','b2'].forEach(p => {
    document.getElementById(`in-${p}`).addEventListener('input', (e) => {
      const v = parseFloat(e.target.value);
      document.getElementById(`val-${p}`).innerText = v;
      if(p==='a1') a1=v; if(p==='b1') b1=v; if(p==='a2') a2=v; if(p==='b2') b2=v;
      drawVectors();
    });
  });

  return objects;
}
