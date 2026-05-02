import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { createMathFunctionScene } from './math_functions.js';
import { createPolyhedraScene } from './polyhedra.js';
import { createSurfaceScene } from './surfaces.js';
import { createComplexScene } from './complex.js';
import { createOxyzScene } from './oxyz.js';
import { createExpLogScene } from './exp_log.js';

// UI Elements
const navLinks = document.querySelectorAll('#nav-menu a');
const topicTitle = document.getElementById('topic-title');
const btnToggleInfo = document.getElementById('btn-toggle-info');
const btnCloseInfo = document.getElementById('btn-close-info');
const infoPanel = document.getElementById('info-panel');
const infoContent = document.getElementById('info-content');
const overlayControls = document.getElementById('overlay-controls');
const canvasContainer = document.getElementById('canvas-container');

// Three.js State
let scene, camera, renderer, controls;
let currentObjects = [];
let animationId;
let currentTopic = 'khảo_sát';

// Initialize Three.js
function initThree() {
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0f172a); 
  
  camera = new THREE.PerspectiveCamera(75, canvasContainer.clientWidth / canvasContainer.clientHeight, 0.1, 1000);
  camera.position.set(5, 5, 5);
  
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(canvasContainer.clientWidth, canvasContainer.clientHeight);
  renderer.setPixelRatio(window.devicePixelRatio);
  canvasContainer.insertBefore(renderer.domElement, overlayControls);
  
  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.05;
  
  // Lighting
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
  scene.add(ambientLight);
  
  const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
  dirLight.position.set(10, 20, 10);
  scene.add(dirLight);

  const pointLight = new THREE.PointLight(0x3b82f6, 1, 100);
  pointLight.position.set(-10, 10, -10);
  scene.add(pointLight);

  window.addEventListener('resize', onWindowResize);
  
  loadTopic(currentTopic);
  animate();
}

function onWindowResize() {
  camera.aspect = canvasContainer.clientWidth / canvasContainer.clientHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(canvasContainer.clientWidth, canvasContainer.clientHeight);
}

function clearScene() {
  currentObjects.forEach(obj => {
    scene.remove(obj);
    if (obj.geometry) obj.geometry.dispose();
    if (obj.material) {
      if (Array.isArray(obj.material)) obj.material.forEach(m => m.dispose());
      else obj.material.dispose();
    }
  });
  currentObjects = [];
  overlayControls.innerHTML = '';
}

function animate() {
  animationId = requestAnimationFrame(animate);
  controls.update();
  
  currentObjects.forEach(obj => {
    if(obj.userData && obj.userData.autoRotate) {
      obj.rotation.y += 0.005;
      if (obj.geometry && obj.geometry.type !== 'SphereGeometry') {
          obj.rotation.x += 0.002;
      }
    }
  });
  
  renderer.render(scene, camera);
}

// Theory Data (Super Detailed based on toan.pdf)
const theoryData = {
  'khảo_sát': {
    title: 'Khảo Sát Hàm Số & Đạo Hàm',
    html: `
      <h4>1. Sự đồng biến, nghịch biến</h4>
      <p>Hàm số <span class="highlight">y = f(x)</span> có đạo hàm trên K:</p>
      <ul>
        <li>Nếu <span class="highlight">f'(x) > 0</span> ∀x ∈ K (f'(x)=0 tại hữu hạn điểm) ⇒ f(x) đồng biến trên K.</li>
        <li>Nếu <span class="highlight">f'(x) < 0</span> ∀x ∈ K (f'(x)=0 tại hữu hạn điểm) ⇒ f(x) nghịch biến trên K.</li>
      </ul>
      <p><strong>Ví dụ:</strong> Khảo sát tính đơn điệu của y = x³ - 3x + 2.</p>
      <div class="math-formula">
        y' = 3x² - 3. Cho y' = 0 ⇔ x = ±1.<br>
        Bảng xét dấu y':<br>
        x ∈ (-∞, -1): y' > 0 ⇒ Đồng biến.<br>
        x ∈ (-1, 1): y' < 0 ⇒ Nghịch biến.<br>
        x ∈ (1, +∞): y' > 0 ⇒ Đồng biến.
      </div>
      <h4>2. Cực trị hàm số</h4>
      <p>Điều kiện cần: f'(x0) = 0. Điều kiện đủ:</p>
      <div class="math-formula">
        Cực đại: y' đổi dấu từ (+) sang (-) khi qua x0, hoặc y'(x0) = 0 và y''(x0) < 0.<br>
        Cực tiểu: y' đổi dấu từ (-) sang (+) khi qua x0, hoặc y'(x0) = 0 và y''(x0) > 0.
      </div>
      <p><strong>Ví dụ:</strong> y = x³ - 3x + 2 có y'' = 6x.<br> Tại x = -1, y'' = -6 < 0 ⇒ Cực đại (y=4).<br> Tại x = 1, y'' = 6 > 0 ⇒ Cực tiểu (y=0).</p>
      <h4>3. Đường tiệm cận</h4>
      <div class="math-formula">
        TC Ngang: Nếu lim(x→+∞) f(x) = y0 ⇒ y = y0.<br>
        TC Đứng: Nếu lim(x→x0) f(x) = ∞ ⇒ x = x0.
      </div>
      <p><strong>Ví dụ:</strong> Hàm phân thức y = (2x - 1)/(x + 1).<br>Tiệm cận đứng: x = -1. Tiệm cận ngang: y = 2.</p>
    `
  },
  'mũ_log': {
    title: 'Mũ & Logarit',
    html: `
      <h4>1. Hàm số lũy thừa và Mũ</h4>
      <p><strong>Định nghĩa:</strong> y = x^α (Lũy thừa), y = a^x (Mũ với a>0, a≠1).</p>
      <p>Tập xác định của x^α phụ thuộc α (Nguyên dương: R, Nguyên âm: R\\{0}, Không nguyên: (0;+∞)).</p>
      <p><strong>Ví dụ:</strong> Rút gọn biểu thức P = a^(√3+1) . a^(2-√3) / (a^(√2-2))^(√2+2)<br>
      P = a^3 / a^(2-4) = a^3 / a^(-2) = a^5.</p>
      <h4>2. Logarit</h4>
      <p><strong>Định nghĩa:</strong> <span class="highlight">log_a(b) = c ⇔ a^c = b</span> (với a>0, a≠1, b>0)</p>
      <div class="math-formula">
        Tính chất cơ bản:<br>
        1. log_a(1) = 0, log_a(a) = 1<br>
        2. log_a(x.y) = log_a(x) + log_a(y)<br>
        3. log_a(x/y) = log_a(x) - log_a(y)<br>
        4. log_a(b^n) = n.log_a(b)<br>
        5. Đổi cơ số: log_a(b) = log_c(b) / log_c(a)
      </div>
      <p><strong>Ví dụ:</strong> Tính log_2(8) + log_3(1/9).<br>
      = log_2(2³) + log_3(3⁻²) = 3 - 2 = 1.</p>
      <h4>3. Đạo hàm hàm mũ và logarit</h4>
      <div class="math-formula">
        (e^x)' = e^x ; (a^x)' = a^x.ln(a)<br>
        (ln|x|)' = 1/x ; (log_a|x|)' = 1/(x.ln a)
      </div>
      <p><strong>Bài toán Lãi kép:</strong> Gửi số tiền A, lãi suất r/kỳ. Sau n kỳ, số tiền là: <span class="highlight">T = A(1+r)^n</span></p>
    `
  },
  'tích_phân': {
    title: 'Nguyên Hàm & Tích Phân',
    html: `
      <h4>1. Nguyên hàm</h4>
      <p>F(x) là nguyên hàm của f(x) trên K nếu F'(x) = f(x).</p>
      <div class="math-formula">
        Bảng nguyên hàm cơ bản:<br>
        ∫x^n dx = x^{n+1}/(n+1) + C (n≠-1)<br>
        ∫1/x dx = ln|x| + C<br>
        ∫e^x dx = e^x + C<br>
        ∫sin(x) dx = -cos(x) + C<br>
        ∫cos(x) dx = sin(x) + C
      </div>
      <p><strong>Ví dụ:</strong> ∫(2x + e^x) dx = x² + e^x + C.</p>
      <h4>2. Tích phân từng phần</h4>
      <div class="math-formula">
        ∫_a^b u dv = (u.v)|_a^b - ∫_a^b v du
      </div>
      <p><strong>Thứ tự đặt u (Nhất log, nhì đa, tam lượng, tứ mũ):</strong> <br>
      Ví dụ: Tính I = ∫x.e^x dx.<br>
      Đặt u=x ⇒ du=dx; dv=e^x dx ⇒ v=e^x.<br>
      I = x.e^x - ∫e^x dx = x.e^x - e^x + C.</p>
      <h4>3. Ứng dụng Tích Phân</h4>
      <p><strong>Diện tích hình phẳng:</strong> S = ∫_a^b |f(x) - g(x)| dx</p>
      <p><strong>Thể tích khối tròn xoay (quay quanh Ox):</strong></p>
      <div class="math-formula">
        V = π.∫_a^b [f(x)]² dx
      </div>
      <p><strong>Ví dụ:</strong> Thể tích khối tròn xoay tạo bởi y=√x, x=0, x=4 quay quanh Ox.<br>
      V = π.∫_0^4 (√x)² dx = π.∫_0^4 x dx = π.[x²/2]|_0^4 = 8π.</p>
    `
  },
  'số_phức': {
    title: 'Số Phức',
    html: `
      <h4>1. Khái niệm cơ bản</h4>
      <p>Số phức: <span class="highlight">z = a + bi</span> (với a, b ∈ R, i² = -1)</p>
      <ul>
        <li>Phần thực: a, Phần ảo: b.</li>
        <li>Số phức liên hợp: <span class="highlight">z̅ = a - bi</span></li>
        <li>Mô đun: <span class="highlight">|z| = √(a² + b²)</span></li>
      </ul>
      <p><strong>Ví dụ:</strong> z = 3 - 4i. Phần thực là 3, phần ảo là -4. Liên hợp z̅ = 3 + 4i. Mô đun |z| = √(3² + (-4)²) = 5.</p>
      <h4>2. Các phép toán Số Phức</h4>
      <div class="math-formula">
        Cộng: (a+bi) + (c+di) = (a+c) + (b+d)i<br>
        Trừ: (a+bi) - (c+di) = (a-c) + (b-d)i<br>
        Nhân: (a+bi)(c+di) = (ac-bd) + (ad+bc)i<br>
        Chia: z1/z2 = (z1.z̅2) / (z2.z̅2) = (z1.z̅2) / |z2|²
      </div>
      <p><strong>Ví dụ Chia Số Phức:</strong> Tính (1+2i)/(3-4i).<br>
      = [(1+2i)(3+4i)] / [3² + (-4)²]<br>
      = (3 + 4i + 6i + 8i²) / 25 = (-5 + 10i)/25 = -1/5 + 2/5i.</p>
      <h4>3. Biểu diễn hình học</h4>
      <p>Mỗi số phức z = a + bi được biểu diễn bởi điểm M(a; b) trên mặt phẳng tọa độ Oxy. Trục Ox là trục thực, trục Oy là trục ảo.</p>
      <p>Khoảng cách từ gốc tọa độ O đến M chính là Mô đun |z|.</p>
    `
  },
  'đa_diện': {
    title: 'Khối Đa Diện',
    html: `
      <h4>1. Khái niệm</h4>
      <p>Hình đa diện là hình tạo bởi một số hữu hạn các đa giác phẳng thỏa mãn: Hai đa giác bất kỳ hoặc không có điểm chung, hoặc có 1 đỉnh chung, hoặc có 1 cạnh chung. Khối đa diện là phần không gian được giới hạn bởi hình đa diện đó.</p>
      <h4>2. Phân loại Khối đa diện đều</h4>
      <p>Chỉ có đúng 5 loại khối đa diện đều, kí hiệu {p;q} (p là số cạnh của một mặt, q là số mặt gặp nhau ở một đỉnh):</p>
      <ul>
        <li><span class="highlight">{3;3} Tứ diện đều:</span> 4 mặt tam giác, 4 đỉnh, 6 cạnh.</li>
        <li><span class="highlight">{4;3} Lập phương:</span> 6 mặt vuông, 8 đỉnh, 12 cạnh.</li>
        <li><span class="highlight">{3;4} Bát diện đều:</span> 8 mặt tam giác, 6 đỉnh, 12 cạnh.</li>
        <li><span class="highlight">{5;3} Mười hai mặt đều:</span> 12 mặt ngũ giác, 20 đỉnh, 30 cạnh.</li>
        <li><span class="highlight">{3;5} Hai mươi mặt đều:</span> 20 mặt tam giác, 12 đỉnh, 30 cạnh.</li>
      </ul>
      <h4>3. Thể tích khối đa diện</h4>
      <div class="math-formula">
        Khối chóp: V = (1/3).B.h (B: dt đáy, h: chiều cao)<br>
        Khối lăng trụ: V = B.h<br>
        Khối hộp chữ nhật: V = a.b.c<br>
        Lập phương: V = a³
      </div>
      <p><strong>Ví dụ:</strong> Cho hình chóp S.ABC có đáy là tam giác vuông cân tại A, AB=a, SA vuông góc với đáy, SA=2a. Tính Thể tích V.<br>
      S_đáy = 1/2.AB.AC = 1/2.a.a = a²/2.<br>
      V = 1/3 . S_đáy . SA = 1/3 . a²/2 . 2a = a³/3.</p>
    `
  },
  'tròn_xoay': {
    title: 'Nón - Trụ - Cầu',
    html: `
      <h4>1. Mặt nón & Khối nón</h4>
      <p>Hình nón tạo thành khi quay tam giác vuông quanh một cạnh góc vuông.</p>
      <div class="math-formula">
        Mối liên hệ: l² = h² + r² (l: đường sinh, h: chiều cao, r: bán kính)<br>
        Diện tích xung quanh: S_xq = π.r.l<br>
        Diện tích toàn phần: S_tp = π.r.l + π.r²<br>
        Thể tích: V = 1/3.π.r².h
      </div>
      <p><strong>Ví dụ:</strong> Hình nón có r=3, h=4. Tính S_xq.<br>
      l = √(3² + 4²) = 5. S_xq = π.3.5 = 15π.</p>
      <h4>2. Mặt trụ & Khối trụ</h4>
      <p>Hình trụ sinh ra khi quay hình chữ nhật quanh một cạnh.</p>
      <div class="math-formula">
        Diện tích xung quanh: S_xq = 2.π.r.l (với l = h)<br>
        Diện tích toàn phần: S_tp = 2.π.r.h + 2.π.r²<br>
        Thể tích: V = π.r².h
      </div>
      <h4>3. Mặt cầu & Khối cầu</h4>
      <div class="math-formula">
        Diện tích mặt cầu: S = 4.π.R²<br>
        Thể tích khối cầu: V = (4/3).π.R³
      </div>
      <p><strong>Mặt cầu ngoại tiếp hình chóp:</strong> Tâm mặt cầu ngoại tiếp là giao điểm của trục đường tròn ngoại tiếp đa giác đáy và mặt phẳng trung trực của một cạnh bên.</p>
    `
  },
  'oxyz': {
    title: 'Hệ Tọa Độ Oxyz',
    html: `
      <h4>1. Hệ tọa độ trong không gian</h4>
      <p>Vector <span class="highlight">u = (x; y; z) ⇔ u = x.i + y.j + z.k</span></p>
      <p>Khoảng cách 2 điểm A(xA, yA, zA), B(xB, yB, zB):<br>
      <span class="highlight">AB = √[(xB-xA)² + (yB-yA)² + (zB-zA)²]</span></p>
      <h4>2. Mặt phẳng</h4>
      <div class="math-formula">
        PT tổng quát: Ax + By + Cz + D = 0<br>
        Vector pháp tuyến: n = (A; B; C)
      </div>
      <p><strong>Ví dụ:</strong> Viết phương trình mặt phẳng đi qua M(1; -2; 3) và có VTPT n = (2; -1; 4).<br>
      2(x - 1) - 1(y + 2) + 4(z - 3) = 0<br>
      ⇔ 2x - y + 4z - 16 = 0.</p>
      <h4>3. Đường thẳng</h4>
      <div class="math-formula">
        PT tham số (đi qua M0(x0,y0,z0), VTCP u=(a,b,c)):<br>
        x = x0 + at<br>
        y = y0 + bt<br>
        z = z0 + ct
      </div>
      <h4>4. Mặt cầu</h4>
      <div class="math-formula">
        PT chính tắc: (x-a)² + (y-b)² + (z-c)² = R²<br>
        (Tâm I(a;b;c), bán kính R).<br>
        PT khai triển: x² + y² + z² - 2ax - 2by - 2cz + d = 0<br>
        Tâm I(a;b;c), R = √(a² + b² + c² - d) > 0.
      </div>
    `
  }
};

function loadTopic(topicId) {
  currentTopic = topicId;
  const data = theoryData[topicId];
  if(data) {
    topicTitle.innerText = data.title;
    infoContent.innerHTML = data.html;
  }
  
  clearScene();
  
  // Reset camera
  camera.position.set(5, 5, 5);
  controls.target.set(0, 0, 0);
  infoPanel.classList.add('open');
  
  switch(topicId) {
    case 'khảo_sát':
      currentObjects = createMathFunctionScene(scene, overlayControls);
      camera.position.set(0, 10, 15);
      break;
    case 'đa_diện':
      currentObjects = createPolyhedraScene(scene, overlayControls);
      camera.position.set(5, 5, 10);
      break;
    case 'tròn_xoay':
      currentObjects = createSurfaceScene(scene, overlayControls);
      camera.position.set(0, 5, 12);
      break;
    case 'mũ_log':
      currentObjects = createExpLogScene(scene, overlayControls);
      camera.position.set(0, 0, 15);
      break;
    case 'tích_phân':
      currentObjects = createMathFunctionScene(scene, overlayControls, 'integral');
      camera.position.set(0, 5, 12);
      break;
    case 'số_phức':
      currentObjects = createComplexScene(scene, overlayControls);
      camera.position.set(0, -10, 15);
      camera.up.set(0, 1, 0);
      break;
    case 'oxyz':
      currentObjects = createOxyzScene(scene, overlayControls);
      camera.position.set(10, 10, 10);
      break;
  }
}

// Event Listeners
navLinks.forEach(link => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    navLinks.forEach(l => l.classList.remove('active'));
    link.classList.add('active');
    loadTopic(link.getAttribute('data-topic'));
  });
});

btnToggleInfo.addEventListener('click', () => {
  infoPanel.classList.toggle('open');
});

btnCloseInfo.addEventListener('click', () => {
  infoPanel.classList.remove('open');
});

// Start
initThree();
