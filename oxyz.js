import * as THREE from 'three';

export function createOxyzScene(scene, controlContainer) {
  const objects = [];
  
  // Axes Helper (Red: X, Green: Y, Blue: Z)
  const axesHelper = new THREE.AxesHelper(15);
  scene.add(axesHelper);
  objects.push(axesHelper);

  // XY Grid
  const gridXY = new THREE.GridHelper(20, 20, 0x3b82f6, 0x1e293b);
  scene.add(gridXY);
  objects.push(gridXY);

  // XZ Grid
  const gridXZ = new THREE.GridHelper(20, 20, 0xec4899, 0x1e293b);
  gridXZ.rotation.x = Math.PI / 2;
  scene.add(gridXZ);
  objects.push(gridXZ);

  // YZ Grid
  const gridYZ = new THREE.GridHelper(20, 20, 0x8b5cf6, 0x1e293b);
  gridYZ.rotation.z = Math.PI / 2;
  scene.add(gridYZ);
  objects.push(gridYZ);

  let currentObject = null;
  let type = 'sphere';
  
  let cx = 3, cy = 4, cz = 2, r = 4;
  let A = 1, B = 1, C = 1, D = -5;

  function loadEquation() {
    if (currentObject) {
      scene.remove(currentObject);
      const idx = objects.indexOf(currentObject);
      if (idx > -1) objects.splice(idx, 1);
    }

    if (type === 'plane') {
      const geometry = new THREE.PlaneGeometry(15, 15);
      const material = new THREE.MeshPhysicalMaterial({
        color: 0x3b82f6,
        transparent: true,
        opacity: 0.6,
        side: THREE.DoubleSide
      });
      currentObject = new THREE.Mesh(geometry, material);
      
      // Calculate normal vector
      const normal = new THREE.Vector3(A, B, C).normalize();
      // Point on the plane: if A!=0, x = -D/A
      let pt = new THREE.Vector3(0, 0, 0);
      if (A !== 0) pt.set(-D/A, 0, 0);
      else if (B !== 0) pt.set(0, -D/B, 0);
      else if (C !== 0) pt.set(0, 0, -D/C);

      currentObject.position.copy(pt);
      currentObject.lookAt(pt.clone().add(normal));
      
      document.getElementById('oxyz-calc').innerHTML = `
        <b>Phương trình:</b> ${A}x + ${B}y + ${C}z + ${D} = 0<br>
        <b>VTPT:</b> n = (${A}; ${B}; ${C})
      `;

    } else if (type === 'sphere') {
      const geometry = new THREE.SphereGeometry(r, 32, 32);
      const material = new THREE.MeshPhysicalMaterial({
        color: 0xec4899,
        transparent: true,
        opacity: 0.5,
        wireframe: true
      });
      currentObject = new THREE.Mesh(geometry, material);
      currentObject.position.set(cx, cy, cz);

      document.getElementById('oxyz-calc').innerHTML = `
        <b>Phương trình:</b> (x - ${cx})² + (y - ${cy})² + (z - ${cz})² = ${r*r}<br>
        <b>Tâm I:</b> (${cx}; ${cy}; ${cz})<br>
        <b>Bán kính:</b> R = ${r}
      `;
    }

    if (currentObject) {
      scene.add(currentObject);
      objects.push(currentObject);
    }
  }

  controlContainer.innerHTML = `
    <div class="control-group">
      <label>Mô phỏng hình học Oxyz:</label>
      <select id="oxyz-select">
        <option value="sphere">Mặt cầu (Sphere)</option>
        <option value="plane">Mặt phẳng (Plane)</option>
      </select>
    </div>
    
    <div id="controls-sphere">
      <div style="display:flex; gap:10px; margin-top:5px;">
        <div class="control-group" style="flex:1">
          <label>Tâm x: <span id="val-cx">${cx}</span></label>
          <input type="range" id="in-cx" min="-10" max="10" value="${cx}">
        </div>
        <div class="control-group" style="flex:1">
          <label>Tâm y: <span id="val-cy">${cy}</span></label>
          <input type="range" id="in-cy" min="-10" max="10" value="${cy}">
        </div>
      </div>
      <div style="display:flex; gap:10px; margin-top:5px;">
        <div class="control-group" style="flex:1">
          <label>Tâm z: <span id="val-cz">${cz}</span></label>
          <input type="range" id="in-cz" min="-10" max="10" value="${cz}">
        </div>
        <div class="control-group" style="flex:1">
          <label>R: <span id="val-r">${r}</span></label>
          <input type="range" id="in-r" min="1" max="10" value="${r}">
        </div>
      </div>
    </div>

    <div id="controls-plane" style="display:none;">
      <div style="display:flex; gap:10px; margin-top:5px;">
        <div class="control-group" style="flex:1">
          <label>A: <span id="val-A">${A}</span></label>
          <input type="range" id="in-A" min="-5" max="5" value="${A}">
        </div>
        <div class="control-group" style="flex:1">
          <label>B: <span id="val-B">${B}</span></label>
          <input type="range" id="in-B" min="-5" max="5" value="${B}">
        </div>
      </div>
      <div style="display:flex; gap:10px; margin-top:5px;">
        <div class="control-group" style="flex:1">
          <label>C: <span id="val-C">${C}</span></label>
          <input type="range" id="in-C" min="-5" max="5" value="${C}">
        </div>
        <div class="control-group" style="flex:1">
          <label>D: <span id="val-D">${D}</span></label>
          <input type="range" id="in-D" min="-20" max="20" value="${D}">
        </div>
      </div>
    </div>

    <div class="math-formula" style="margin-top: 10px; margin-bottom: 0;" id="oxyz-calc"></div>
  `;

  loadEquation();

  document.getElementById('oxyz-select').addEventListener('change', (e) => {
    type = e.target.value;
    document.getElementById('controls-sphere').style.display = type === 'sphere' ? 'block' : 'none';
    document.getElementById('controls-plane').style.display = type === 'plane' ? 'block' : 'none';
    loadEquation();
  });

  // Sphere Events
  ['cx','cy','cz','r'].forEach(p => {
    document.getElementById(`in-${p}`).addEventListener('input', (e) => {
      const v = parseFloat(e.target.value);
      document.getElementById(`val-${p}`).innerText = v;
      if(p==='cx') cx=v; if(p==='cy') cy=v; if(p==='cz') cz=v; if(p==='r') r=v;
      loadEquation();
    });
  });

  // Plane Events
  ['A','B','C','D'].forEach(p => {
    document.getElementById(`in-${p}`).addEventListener('input', (e) => {
      const v = parseFloat(e.target.value);
      document.getElementById(`val-${p}`).innerText = v;
      if(p==='A') A=v; if(p==='B') B=v; if(p==='C') C=v; if(p==='D') D=v;
      loadEquation();
    });
  });

  return objects;
}
