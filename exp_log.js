import * as THREE from 'three';

export function createExpLogScene(scene, controlContainer) {
  const objects = [];

  const axesHelper = new THREE.AxesHelper(15);
  scene.add(axesHelper);
  objects.push(axesHelper);

  const gridHelper = new THREE.GridHelper(30, 30, 0x3b82f6, 0x1e293b);
  scene.add(gridHelper);
  objects.push(gridHelper);

  let expLine, logLine, symLine;
  let base = Math.E;

  function drawGraphs() {
    if (expLine) scene.remove(expLine);
    if (logLine) scene.remove(logLine);
    if (symLine) scene.remove(symLine);
    
    [expLine, logLine, symLine].forEach(obj => {
      if(obj) {
        const idx = objects.indexOf(obj);
        if(idx > -1) objects.splice(idx, 1);
      }
    });

    // y = a^x (Exponential)
    const expPoints = [];
    for (let x = -5; x <= 5; x += 0.1) {
      const y = Math.pow(base, x);
      if (y <= 15) expPoints.push(new THREE.Vector3(x, y, 0));
    }
    const expGeometry = new THREE.BufferGeometry().setFromPoints(expPoints);
    const expMaterial = new THREE.LineBasicMaterial({ color: 0xef4444, linewidth: 3 });
    expLine = new THREE.Line(expGeometry, expMaterial);
    scene.add(expLine);
    objects.push(expLine);

    // y = log_a(x) (Logarithmic)
    const logPoints = [];
    for (let x = 0.01; x <= 15; x += 0.1) {
      const y = Math.log(x) / Math.log(base);
      if (y >= -5) logPoints.push(new THREE.Vector3(x, y, 0));
    }
    const logGeometry = new THREE.BufferGeometry().setFromPoints(logPoints);
    const logMaterial = new THREE.LineBasicMaterial({ color: 0x3b82f6, linewidth: 3 });
    logLine = new THREE.Line(logGeometry, logMaterial);
    scene.add(logLine);
    objects.push(logLine);

    // y = x (Symmetry line)
    const symPoints = [];
    symPoints.push(new THREE.Vector3(-5, -5, 0));
    symPoints.push(new THREE.Vector3(15, 15, 0));
    const symGeometry = new THREE.BufferGeometry().setFromPoints(symPoints);
    const symMaterial = new THREE.LineDashedMaterial({ color: 0x94a3b8, dashSize: 0.5, gapSize: 0.5 });
    symLine = new THREE.Line(symGeometry, symMaterial);
    symLine.computeLineDistances();
    scene.add(symLine);
    objects.push(symLine);

    const calcDiv = document.getElementById('explog-calc');
    if (calcDiv) {
      calcDiv.innerHTML = `
        <b>Cơ số a = ${base.toFixed(2)}</b><br>
        <span style="color: #ef4444;">Màu đỏ: y = ${base.toFixed(2)}ˣ</span><br>
        <span style="color: #3b82f6;">Màu xanh: y = log_${base.toFixed(2)}(x)</span>
      `;
    }
  }

  controlContainer.innerHTML = `
    <div class="control-group">
      <label>Đồ thị Mũ & Logarit:</label>
    </div>
    
    <div class="control-group" style="margin-top:5px;">
      <label>Cơ số a (a > 0, a ≠ 1): <span id="val-base">${base.toFixed(2)}</span></label>
      <input type="range" id="in-base" min="0.1" max="5" value="${base}" step="0.1">
    </div>

    <div class="math-formula" style="margin-top: 10px; margin-bottom: 0;" id="explog-calc"></div>
  `;

  drawGraphs();

  document.getElementById('in-base').addEventListener('input', (e) => {
    let v = parseFloat(e.target.value);
    if (v === 1) v = 1.1; // a != 1
    base = v;
    document.getElementById('val-base').innerText = v.toFixed(2);
    drawGraphs();
  });

  return objects;
}
