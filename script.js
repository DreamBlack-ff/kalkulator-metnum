/* =============================================
   Modal — Info Metode
   ============================================= */

const modalData = {
  newton: {
    emoji: '🌸',
    title: 'Newton-Raphson',
    tagline: 'Metode iteratif berbasis turunan fungsi',
    desc: `Metode Newton-Raphson mencari akar persamaan f(x) = 0 dengan menarik <strong>garis tangen</strong> pada kurva di titik tebakan awal, lalu menggunakan titik potongnya dengan sumbu-x sebagai tebakan berikutnya. Proses ini diulang hingga error lebih kecil dari toleransi yang ditentukan.`,
    formulaLabel: 'Rumus Iterasi',
    formula: 'xᵢ₊₁ = xᵢ − f(xᵢ) / f\'(xᵢ)',
    formulaCaption: 'Persamaan (2.1) — diturunkan dari ekspansi deret Taylor orde pertama',
    formulaClass: '',
    inputs: [
      { label: 'f(x)', req: true },
      { label: "f'(x)", req: true },
      { label: 'x₀', req: true },
      { label: 'x₁', req: false, note: '(tidak perlu)' },
    ],
    pros: ['Konvergensi sangat cepat (kuadratik, orde 2)', 'Hanya butuh 1 tebakan awal x₀', 'Iterasi sangat sedikit jika x₀ dekat akar'],
    cons: ['Wajib menyediakan turunan f\'(x)', 'Gagal jika f\'(xᵢ) = 0', 'Sensitif terhadap pemilihan x₀'],
  },
  secant: {
    emoji: '🌿',
    title: 'Secant',
    tagline: 'Metode iteratif tanpa perlu turunan fungsi',
    desc: `Metode Secant adalah pengembangan Newton-Raphson yang <strong>tidak membutuhkan turunan analitik</strong>. Sebagai gantinya, turunan didekati dengan beda hingga menggunakan dua titik iterasi sebelumnya. Garis yang menghubungkan dua titik tersebut disebut <em>garis secant</em>, dan titik potongnya dengan sumbu-x menjadi tebakan berikutnya.`,
    formulaLabel: 'Rumus Iterasi',
    formula: 'xᵢ₊₁ = xᵢ − f(xᵢ) · (xᵢ − xᵢ₋₁) / [f(xᵢ) − f(xᵢ₋₁)]',
    formulaCaption: 'Persamaan (2.2) — aproksimasi beda hingga menggantikan turunan',
    formulaClass: 'green-formula',
    inputs: [
      { label: 'f(x)', req: true },
      { label: "f'(x)", req: false, note: '(tidak perlu)' },
      { label: 'x₀', req: true },
      { label: 'x₁', req: true },
    ],
    pros: ['Tidak butuh turunan f\'(x)', 'Lebih fleksibel untuk fungsi kompleks', 'Konvergensi superlinier (orde ≈ 1.618)'],
    cons: ['Butuh 2 tebakan awal x₀ dan x₁', 'Bisa gagal jika f(xᵢ) ≈ f(xᵢ₋₁)', 'Lebih banyak iterasi dari Newton-Raphson'],
  }
};

function openModal(method) {
  const d = modalData[method];
  const isGreen = method === 'secant';

  document.getElementById('modalContent').innerHTML = `
    <div class="modal-hero">
      <span class="modal-emoji">${d.emoji}</span>
      <h2 class="modal-title">Metode ${d.title}</h2>
      <p class="modal-tagline">${d.tagline}</p>
    </div>
    <div class="modal-body">

      <div>
        <p class="modal-section-title ${isGreen ? 'green' : 'pink'}">📖 Penjelasan</p>
        <p class="modal-desc">${d.desc}</p>
      </div>

      <div>
        <p class="modal-section-title ${isGreen ? 'green' : 'pink'}">${d.formulaLabel}</p>
        <div class="modal-formula ${d.formulaClass}">
          <p class="formula-text">${d.formula}</p>
          <p class="formula-caption">${d.formulaCaption}</p>
        </div>
      </div>

      <div>
        <p class="modal-section-title ${isGreen ? 'green' : 'pink'}">📥 Input yang Dibutuhkan</p>
        <div>
          ${d.inputs.map(inp => `
            <span class="modal-input-tag ${inp.req ? 'req' : ''}">${inp.label}${inp.note ? ' ' + inp.note : ''}</span>
          `).join('')}
        </div>
      </div>

      <div>
        <p class="modal-section-title ${isGreen ? 'green' : 'pink'}">⚖️ Kelebihan &amp; Kekurangan</p>
        <div class="pro-con">
          <div class="pro-box">
            <p class="pro-con-title">✓ Kelebihan</p>
            <ul>${d.pros.map(p => `<li>${p}</li>`).join('')}</ul>
          </div>
          <div class="con-box">
            <p class="pro-con-title">✕ Kekurangan</p>
            <ul>${d.cons.map(c => `<li>${c}</li>`).join('')}</ul>
          </div>
        </div>
      </div>

    </div>
  `;

  const overlay = document.getElementById('modalOverlay');
  overlay.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  document.getElementById('modalOverlay').classList.remove('open');
  document.body.style.overflow = '';
}

// Close on Escape key
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeModal();
});

/* =============================================
   Kalkulator Metode Numerik — script.js
   ============================================= */

let currentMethod = 'newton';

// ── Method switcher ──────────────────────────
function switchMethod(method) {
  currentMethod = method;

  document.getElementById('tabNewton').classList.toggle('active', method === 'newton');
  document.getElementById('tabSecant').classList.toggle('active', method === 'secant');

  document.getElementById('dfxGroup').style.display  = method === 'newton' ? 'flex' : 'none';
  document.getElementById('x1Group').style.display   = method === 'secant'  ? 'flex' : 'none';

  clearResults();
  hideError();
}

// ── Parse user-typed function ─────────────────
function parseFunc(str) {
  // Allow Math.xxx and plain trig/exp names
  const safe = str
    .replace(/\bsin\b/g, 'Math.sin')
    .replace(/\bcos\b/g, 'Math.cos')
    .replace(/\btan\b/g, 'Math.tan')
    .replace(/\bexp\b/g, 'Math.exp')
    .replace(/\blog\b/g, 'Math.log')
    .replace(/\bsqrt\b/g, 'Math.sqrt')
    .replace(/\babs\b/g, 'Math.abs')
    .replace(/\^/g, '**');
  return new Function('x', '"use strict"; return (' + safe + ');');
}

// ── Main calculate entry ──────────────────────
function calculate() {
  hideError();

  const fxStr  = document.getElementById('fx').value.trim();
  const dfxStr = document.getElementById('dfx').value.trim();
  const x0     = parseFloat(document.getElementById('x0').value);
  const x1     = parseFloat(document.getElementById('x1').value);
  const tol    = parseFloat(document.getElementById('tolerance').value);
  const maxIter= parseInt(document.getElementById('maxIter').value);

  // Validation
  if (!fxStr)          return showError('⚠️ Fungsi f(x) wajib diisi!');
  if (isNaN(x0))       return showError('⚠️ Nilai awal x₀ wajib diisi!');
  if (currentMethod === 'secant' && isNaN(x1))
                       return showError('⚠️ Nilai awal x₁ wajib diisi untuk metode Secant!');
  if (currentMethod === 'newton' && !dfxStr)
                       return showError('⚠️ Turunan f\'(x) wajib diisi untuk metode Newton-Raphson!');
  if (isNaN(tol) || tol <= 0)
                       return showError('⚠️ Toleransi error harus bernilai positif!');
  if (isNaN(maxIter) || maxIter < 1)
                       return showError('⚠️ Maksimum iterasi minimal 1!');

  let f, df;
  try {
    f = parseFunc(fxStr);
    f(x0); // test call
  } catch(e) {
    return showError('⚠️ Format fungsi f(x) tidak valid! Periksa kembali penulisannya.');
  }
  if (currentMethod === 'newton') {
    try {
      df = parseFunc(dfxStr);
      df(x0);
    } catch(e) {
      return showError('⚠️ Format turunan f\'(x) tidak valid!');
    }
  }

  // Run algorithm
  let result;
  clearTable();

  if (currentMethod === 'newton') {
    result = newtonRaphson(f, df, x0, tol, maxIter);
  } else {
    result = secant(f, x0, x1, tol, maxIter);
  }

  displayResult(result);
}

// ── Newton-Raphson ────────────────────────────
function newtonRaphson(f, df, x0, tol, maxIter) {
  let xi = x0;
  let rows = [];
  let converged = false;
  let lastConvergeIdx = -1;

  // Update table header
  document.getElementById('thExtraLabel').textContent = "f'(xᵢ)";

  for (let i = 1; i <= maxIter; i++) {
    const fxi  = f(xi);
    const dfxi = df(xi);

    if (Math.abs(dfxi) < 1e-10) {
      showError('⚠️ f\'(xᵢ) = 0 pada iterasi ' + i + '. Coba nilai awal lain!');
      break;
    }

    const xNext = xi - fxi / dfxi;
    const error = Math.abs(xNext - xi);

    rows.push({ i, xi: xNext, fxi: f(xNext), extra: dfxi, error, converge: error < tol });

    if (error < tol) {
      lastConvergeIdx = rows.length - 1;
      converged = true;
      xi = xNext;
      break;
    }
    xi = xNext;
  }

  renderRows(rows);
  return { root: xi, iters: rows.length, converged, method: 'Newton-Raphson 🌸' };
}

// ── Secant ────────────────────────────────────
function secant(f, x0, x1, tol, maxIter) {
  let a = x0, b = x1;
  let rows = [];
  let converged = false;

  // Update table header
  document.getElementById('thExtraLabel').textContent = 'f(xᵢ₋₁)';

  for (let i = 1; i <= maxIter; i++) {
    const fa = f(a);
    const fb = f(b);
    const denom = fb - fa;

    if (Math.abs(denom) < 1e-10) {
      showError('⚠️ Pembagi mendekati nol pada iterasi ' + i + '. Coba nilai awal lain!');
      break;
    }

    const xNext = b - fb * (b - a) / denom;
    const error = Math.abs(xNext - b);

    rows.push({ i, xi: xNext, fxi: f(xNext), extra: fa, error, converge: error < tol });

    if (error < tol) {
      converged = true;
      b = xNext;
      break;
    }
    a = b;
    b = xNext;
  }

  renderRows(rows);
  return { root: b, iters: rows.length, converged, method: 'Secant 🌿' };
}

// ── Render table rows ─────────────────────────
function renderRows(rows) {
  const tbody = document.querySelector('#iterationTable tbody');
  tbody.innerHTML = rows.map(r => `
    <tr class="${r.converge ? 'row-converge' : ''}">
      <td>${r.i}</td>
      <td>${fmt(r.xi)}</td>
      <td>${fmt(r.fxi)}</td>
      <td>${fmt(r.extra)}</td>
      <td>${r.error.toExponential(3)}</td>
    </tr>
  `).join('');
}

// ── Display root result ───────────────────────
function displayResult(res) {
  document.getElementById('resultEmpty').style.display   = 'none';
  document.getElementById('resultContent').style.display = 'block';

  document.getElementById('rootValue').textContent =
    res.converged ? res.root.toFixed(8) : res.root.toFixed(8) + ' (tidak konvergen)';

  document.getElementById('iterCount').textContent  = res.iters + ' iterasi';
  document.getElementById('methodTag').textContent  = res.method;
}

// ── Helpers ───────────────────────────────────
function fmt(n) {
  if (!isFinite(n)) return '∞';
  return n.toFixed(6);
}

function clearTable() {
  document.querySelector('#iterationTable tbody').innerHTML = '';
}

function clearResults() {
  document.getElementById('resultEmpty').style.display   = 'block';
  document.getElementById('resultContent').style.display = 'none';
}

function showError(msg) {
  const el = document.getElementById('errorMsg');
  el.textContent = msg;
  el.style.display = 'block';
}

function hideError() {
  const el = document.getElementById('errorMsg');
  el.textContent = '';
  el.style.display = 'none';
}

function resetForm() {
  document.getElementById('fx').value        = '';
  document.getElementById('dfx').value       = '';
  document.getElementById('x0').value        = '';
  document.getElementById('x1').value        = '';
  document.getElementById('tolerance').value = '0.0001';
  document.getElementById('maxIter').value   = '50';
  clearTable();
  clearResults();
  hideError();
}
