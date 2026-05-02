import * as THREE from 'three';
import { ParametricGeometry } from 'three/examples/jsm/geometries/ParametricGeometry.js';

export function createMathFunctionScene(scene, controlContainer, mode = 'function') {
  const objects = [];
  
  // Axes
  const axesHelper = new THREE.AxesHelper(15);
  scene.add(axesHelper);
  objects.push(axesHelper);

  const gridHelper = new THREE.GridHelper(30, 30, 0x3b82f6, 0x1e293b);
  scene.add(gridHelper);
  objects.push(gridHelper);

  if (mode === 'function') {
    // 2D Cubic function in 3D space: y = ax^3 + bx^2 + cx + d
    let a = 1, b = -3, c = 0, d = 2;
    let curveLine = null;
    let extremePoints = [];

    function updateCubic() {
      if (curveLine) {
        scene.remove(curveLine);
        objects.splice(objects.indexOf(curveLine), 1);
        extremePoints.forEach(p => {
          scene.remove(p);
          objects.splice(objects.indexOf(p), 1);
        });
        extremePoints = [];
      }

      const points = [];
      for (let x = -5; x <= 5; x += 0.1) {
        const y = a * Math.pow(x, 3) + b * Math.pow(x, 2) + c * x + d;
        if (Math.abs(y) <= 15) { // Limit y range for visibility
          points.push(new THREE.Vector3(x, y, 0));
        }
      }

      const geometry = new THREE.BufferGeometry().setFromPoints(points);
      const material = new THREE.LineBasicMaterial({ color: 0x3b82f6, linewidth: 3 });
      curveLine = new THREE.Line(geometry, material);
      scene.add(curveLine);
      objects.push(curveLine);

      // Find extreme points (y' = 3ax^2 + 2bx + c = 0)
      const delta = 4*b*b - 12*a*c;
      let resultHTML = `<p>Đạo hàm: y' = ${3*a}x² + ${2*b}x + ${c}</p>`;
      
      if (a !== 0 && delta > 0) {
        const x1 = (-2*b - Math.sqrt(delta)) / (6*a);
        const x2 = (-2*b + Math.sqrt(delta)) / (6*a);
        const y1 = a * Math.pow(x1, 3) + b * Math.pow(x1, 2) + c * x1 + d;
        const y2 = a * Math.pow(x2, 3) + b * Math.pow(x2, 2) + c * x2 + d;

        [ {x:x1, y:y1}, {x:x2, y:y2} ].forEach(pt => {
          if(Math.abs(pt.y) <= 15) {
            const sphereGeo = new THREE.SphereGeometry(0.3);
            const sphereMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
            const dot = new THREE.Mesh(sphereGeo, sphereMat);
            dot.position.set(pt.x, pt.y, 0);
            scene.add(dot);
            objects.push(dot);
            extremePoints.push(dot);
          }
        });
        resultHTML += `<p style="color:#ef4444">Cực trị tại: x₁ ≈ ${x1.toFixed(2)}, x₂ ≈ ${x2.toFixed(2)}</p>`;
      } else {
        resultHTML += `<p style="color:#94a3b8">Hàm số không có cực trị.</p>`;
      }

      const calcDiv = document.getElementById('func-calc');
      if(calcDiv) calcDiv.innerHTML = resultHTML;
    }

    controlContainer.innerHTML = `
      <div class="control-group">
        <label>Khảo sát hàm số: y = ax³ + bx² + cx + d</label>
      </div>
      <div style="display:flex; gap:10px; margin-top:5px;">
        <div class="control-group" style="flex:1">
          <label>a: <span id="val-a">${a}</span></label>
          <input type="range" id="input-fa" min="-5" max="5" value="${a}" step="0.5">
        </div>
        <div class="control-group" style="flex:1">
          <label>b: <span id="val-b">${b}</span></label>
          <input type="range" id="input-fb" min="-10" max="10" value="${b}" step="1">
        </div>
      </div>
      <div style="display:flex; gap:10px; margin-top:5px;">
        <div class="control-group" style="flex:1">
          <label>c: <span id="val-c">${c}</span></label>
          <input type="range" id="input-fc" min="-10" max="10" value="${c}" step="1">
        </div>
        <div class="control-group" style="flex:1">
          <label>d: <span id="val-d">${d}</span></label>
          <input type="range" id="input-fd" min="-10" max="10" value="${d}" step="1">
        </div>
      </div>
      <div class="math-formula" style="margin-top: 10px; margin-bottom: 0;" id="func-calc"></div>
    `;

    updateCubic();

    ['a','b','c','d'].forEach(param => {
      controlContainer.querySelector(`#input-f${param}`).addEventListener('input', (e) => {
        const val = parseFloat(e.target.value);
        controlContainer.querySelector(`#val-${param}`).innerText = val;
        if(param==='a') a = val;
        if(param==='b') b = val;
        if(param==='c') c = val;
        if(param==='d') d = val;
        updateCubic();
      });
    });

  } else if (mode === 'integral') {
    // Volume of revolution
    let boundB = 4;
    let lathe = null;

    function updateIntegral() {
      if (lathe) {
        scene.remove(lathe);
        objects.splice(objects.indexOf(lathe), 1);
      }

      const points = [];
      // Function y = sqrt(x) -> x = y^2 (Quay quanh Ox thì điểm 2D là (x, f(x)) -> (y, x))
      // LatheGeometry quay mảng Vector2(r, y) quanh trục Y
      // Nên ta cho y chạy từ 0 đến b, bán kính r = f(y) = sqrt(y)
      for (let x = 0; x <= boundB; x += 0.1) {
        const r = Math.sqrt(x) * 2; // scale up for visibility
        points.push(new THREE.Vector2(r, x));
      }

      const geometry = new THREE.LatheGeometry(points, 32);
      const material = new THREE.MeshPhysicalMaterial({ 
        color: 0xec4899,
        transmission: 0.5,
        opacity: 0.8,
        transparent: true,
        roughness: 0.1,
        metalness: 0.2,
        side: THREE.DoubleSide
      });
      
      lathe = new THREE.Mesh(geometry, material);
      // Rotate to match Ox axis
      lathe.rotation.z = -Math.PI / 2;
      
      scene.add(lathe);
      objects.push(lathe);

      const V = Math.PI * (boundB * boundB) / 2;
      document.getElementById('integral-calc').innerHTML = `
        <b>Thể tích V = π.∫(√x)² dx từ 0 đến ${boundB}:</b><br>
        V = ${V.toFixed(2)} π (đvtt)
      `;
    }

    controlContainer.innerHTML = `
      <div class="control-group">
        <label>Thể tích khối tròn xoay: y = √x quay quanh Ox</label>
      </div>
      <div class="control-group" style="margin-top:10px">
        <label>Cận b (Từ x=0 đến x=b): <span id="val-bound">${boundB}</span></label>
        <input type="range" id="input-bound" min="1" max="10" value="${boundB}" step="0.5">
      </div>
      <div class="math-formula" style="margin-top: 10px; margin-bottom: 0;" id="integral-calc"></div>
    `;

    updateIntegral();

    document.getElementById('input-bound').addEventListener('input', (e) => {
      boundB = parseFloat(e.target.value);
      document.getElementById('val-bound').innerText = boundB;
      updateIntegral();
    });
  }
  
  return objects;
}
