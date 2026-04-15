/* =========================================================
   NutriVision AI – Frontend Application
   ========================================================= */

const API = '';  // same origin (FastAPI serves both frontend + API on port 8000)

// ─── State ─────────────────────────────────────────────────
let allFoods = [];
let currentMeals = { breakfast: [], lunch: [], dinner: [], snacks: [] };
let activeModalSlot = 'breakfast';
let selectedGender = 'male';

// ─── Init ──────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initScrollReveal();
  loadFoods();
  loadMeals();
  loadTips();
  initAnalyzer();
  initCalculator();
  initModal();
  initDashboard();
  initCustomFoodModals();
});

// ═════════════════════════════════════════════════════════
// NAVBAR
// ═════════════════════════════════════════════════════════
function initNavbar() {
  const navbar = document.getElementById('navbar');
  const toggle = document.getElementById('mobileToggle');
  const links = document.getElementById('navLinks');

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 40);
  });

  toggle.addEventListener('click', () => {
    links.classList.toggle('open');
  });

  // Close mobile menu on link click
  links.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => links.classList.remove('open'));
  });
}

// ═════════════════════════════════════════════════════════
// SCROLL REVEAL
// ═════════════════════════════════════════════════════════
function initScrollReveal() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        observer.unobserve(e.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
}

// ═════════════════════════════════════════════════════════
// LOAD FOODS
// ═════════════════════════════════════════════════════════
async function loadFoods() {
  try {
    const res = await fetch(`${API}/api/foods`);
    const data = await res.json();
    allFoods = data.foods;
    renderQuickFoods();
    renderFoodGrid(allFoods);
    initFoodSearch();
  } catch (err) {
    console.error('Failed to load foods:', err);
  }
}

function renderQuickFoods() {
  const container = document.getElementById('quickFoods');
  const quickIds = [1, 2, 17, 3, 25, 13, 21, 33, 15, 41];
  container.innerHTML = quickIds.map(id => {
    const f = allFoods.find(x => x.id === id);
    if (!f) return '';
    return `<button class="quick-food-btn" data-food-id="${f.id}">${f.emoji} ${f.name}</button>`;
  }).join('');

  container.querySelectorAll('.quick-food-btn').forEach(btn => {
    btn.addEventListener('click', () => analyzeFood(parseInt(btn.dataset.foodId)));
  });
}

// ═════════════════════════════════════════════════════════
// FOOD ANALYZER
// ═════════════════════════════════════════════════════════
function initAnalyzer() {
  const uploadArea = document.getElementById('uploadArea');
  const fileInput = document.getElementById('foodImageInput');

  fileInput.addEventListener('change', () => {
    if (fileInput.files.length) {
      // Simulate analysis with a random food
      const randomFood = allFoods[Math.floor(Math.random() * allFoods.length)];
      analyzeFood(randomFood.id);
    }
  });
}

async function analyzeFood(foodId) {
  try {
    const res = await fetch(`${API}/api/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ foodId })
    });
    const data = await res.json();
    if (data.success) renderAnalysisResult(data.analysis);
  } catch (err) {
    console.error('Analysis error:', err);
  }
}

function renderAnalysisResult(analysis) {
  const panel = document.getElementById('resultsPanel');
  const food = analysis.food;

  // Food name
  document.getElementById('resultFoodName').innerHTML = `
    <div class="food-emoji">${food.emoji}</div>
    <div>
      <h3>${food.name}</h3>
      <div class="serving">${food.serving} · ${food.category}</div>
    </div>`;

  // Calories
  document.getElementById('calorieHighlight').innerHTML = `
    <div>
      <div class="cal-label">Total Calories</div>
      <div class="cal-number">${food.calories}</div>
    </div>
    <div style="text-align:right">
      <div class="cal-label">Health Score</div>
      <div class="cal-number" style="font-size:1.8rem">${analysis.healthScore}/100</div>
    </div>`;

  // Health score bar
  document.getElementById('healthScoreBar').innerHTML = `
    <div style="height:6px;background:rgba(255,255,255,0.06);border-radius:99px;overflow:hidden">
      <div style="height:100%;width:${analysis.healthScore}%;background:linear-gradient(90deg,#00d4aa,#00b4d8);border-radius:99px;transition:width 1s ease"></div>
    </div>`;

  // Macros with rings
  const macros = [
    { name: 'Protein', value: food.protein, unit: 'g', color: '#00d4aa', pct: analysis.macroBreakdown.proteinPercent },
    { name: 'Carbs', value: food.carbs, unit: 'g', color: '#00b4d8', pct: analysis.macroBreakdown.carbPercent },
    { name: 'Fat', value: food.fat, unit: 'g', color: '#ff8c42', pct: analysis.macroBreakdown.fatPercent },
  ];

  document.getElementById('macrosGrid').innerHTML = macros.map(m => {
    const circ = 2 * Math.PI * 25;
    const offset = circ - (circ * Math.min(m.pct, 100) / 100);
    return `<div class="macro-card">
      <div class="macro-ring">
        <svg width="70" height="70" viewBox="0 0 70 70">
          <circle cx="35" cy="35" r="25" fill="none" stroke="rgba(255,255,255,0.06)" stroke-width="6"/>
          <circle cx="35" cy="35" r="25" fill="none" stroke="${m.color}" stroke-width="6" stroke-linecap="round"
            stroke-dasharray="${circ}" stroke-dashoffset="${offset}" style="transition:stroke-dashoffset 1s ease"/>
        </svg>
        <div class="ring-value" style="color:${m.color}">${m.value}${m.unit}</div>
      </div>
      <div class="macro-name">${m.name} (${m.pct}%)</div>
    </div>`;
  }).join('');

  // Micronutrients
  const micros = [
    { name: 'Fiber', value: `${food.fiber}g` },
    { name: 'Vitamin A', value: `${food.vitaminA}% DV` },
    { name: 'Vitamin C', value: `${food.vitaminC}mg` },
    { name: 'Calcium', value: `${food.calcium}mg` },
    { name: 'Iron', value: `${food.iron}mg` },
    { name: 'Potassium', value: `${food.potassium}mg` },
    { name: 'Sodium', value: `${food.sodium}mg` },
  ];

  document.getElementById('microNutrients').innerHTML = micros.map(m =>
    `<div class="micro-item"><span class="micro-name">${m.name}</span><span class="micro-value">${m.value}</span></div>`
  ).join('');

  // Recommendations
  document.getElementById('recommendations').innerHTML = `
    <h4 style="margin-bottom:10px;font-size:0.95rem;color:var(--text-secondary)">💡 Recommendations</h4>
    ${analysis.recommendation.map(r => `<p style="font-size:0.85rem;color:var(--accent-green);margin-bottom:6px">✓ ${r}</p>`).join('')}
  `;

  panel.classList.add('active');
  panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// ═════════════════════════════════════════════════════════
// MEAL PLANNER
// ═════════════════════════════════════════════════════════
async function loadMeals() {
  try {
    const res = await fetch(`${API}/api/meals`);
    const data = await res.json();
    if (data.success) {
      currentMeals = data.meals;
      renderAllMealSlots();
      updateDailySummary();
    }
  } catch (err) {
    console.error('Failed to load meals:', err);
  }
}

function renderAllMealSlots() {
  ['breakfast', 'lunch', 'dinner', 'snacks'].forEach(slot => renderMealSlot(slot));
}

function renderMealSlot(slot) {
  const body = document.querySelector(`[data-slot-body="${slot}"]`);
  const calLabel = document.querySelector(`[data-slot-cal="${slot}"]`);
  const items = currentMeals[slot] || [];

  if (items.length === 0) {
    body.innerHTML = '<div class="empty-slot-msg">No foods added yet</div>';
    calLabel.textContent = '0 kcal';
    return;
  }

  const totalCal = items.reduce((s, i) => s + i.calories, 0);
  calLabel.textContent = `${totalCal} kcal`;

  body.innerHTML = items.map(item => `
    <div class="meal-food-item">
      <div class="food-info">
        <span>${item.emoji}</span>
        <span>${item.name}</span>
      </div>
      <div style="display:flex;align-items:center;gap:10px">
        <span class="food-cal">${item.calories} kcal</span>
        <button class="remove-btn" data-entry-id="${item.entryId}" title="Remove">×</button>
      </div>
    </div>
  `).join('');

  body.querySelectorAll('.remove-btn').forEach(btn => {
    btn.addEventListener('click', () => removeMealEntry(btn.dataset.entryId));
  });
}

async function addFoodToMeal(slot, foodId) {
  try {
    const res = await fetch(`${API}/api/meals`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ slot, foodId })
    });
    const data = await res.json();
    if (data.success) {
      currentMeals = data.meals;
      renderAllMealSlots();
      updateDailySummary();
      refreshDashboard();
    }
  } catch (err) {
    console.error('Failed to add food:', err);
  }
}

async function removeMealEntry(entryId) {
  try {
    const res = await fetch(`${API}/api/meals/${entryId}`, { method: 'DELETE' });
    const data = await res.json();
    if (data.success) {
      currentMeals = data.meals;
      renderAllMealSlots();
      updateDailySummary();
      refreshDashboard();
    }
  } catch (err) {
    console.error('Failed to remove entry:', err);
  }
}

function updateDailySummary() {
  let totalCal = 0, totalProtein = 0, totalCarbs = 0, totalFat = 0;
  for (const slot of Object.values(currentMeals)) {
    for (const item of slot) {
      totalCal += item.calories || 0;
      totalProtein += item.protein || 0;
      totalCarbs += item.carbs || 0;
      totalFat += item.fat || 0;
    }
  }

  // Calorie circle
  const goalCal = 2200;
  const pct = Math.min(totalCal / goalCal, 1);
  const circle = document.getElementById('summaryCalCircle');
  circle.setAttribute('stroke-dashoffset', 440 - 440 * pct);
  document.getElementById('summaryCalNum').textContent = totalCal;

  // Macro bars (target: protein 150g, carbs 250g, fat 70g)
  document.getElementById('summaryProtein').textContent = `${Math.round(totalProtein)}g`;
  document.getElementById('summaryProteinBar').style.width = `${Math.min((totalProtein / 150) * 100, 100)}%`;

  document.getElementById('summaryCarbs').textContent = `${Math.round(totalCarbs)}g`;
  document.getElementById('summaryCarbsBar').style.width = `${Math.min((totalCarbs / 250) * 100, 100)}%`;

  document.getElementById('summaryFat').textContent = `${Math.round(totalFat)}g`;
  document.getElementById('summaryFatBar').style.width = `${Math.min((totalFat / 70) * 100, 100)}%`;
}

// ═════════════════════════════════════════════════════════
// MODAL – Add Food
// ═════════════════════════════════════════════════════════
function initModal() {
  const overlay = document.getElementById('addFoodModal');
  const closeBtn = document.getElementById('modalClose');
  const searchInput = document.getElementById('modalFoodSearch');

  // Add food buttons
  document.querySelectorAll('.add-food-btn').forEach(btn => {
    btn.addEventListener('click', () => openModal(btn.dataset.slot));
  });

  closeBtn.addEventListener('click', closeModal);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) closeModal(); });

  searchInput.addEventListener('input', debounce(() => {
    renderModalFoodList(searchInput.value.trim());
  }, 200));
}

function openModal(slot) {
  activeModalSlot = slot;
  const slotNames = { breakfast: 'Breakfast', lunch: 'Lunch', dinner: 'Dinner', snacks: 'Snacks' };
  document.getElementById('modalSlotName').textContent = slotNames[slot];
  document.getElementById('modalFoodSearch').value = '';
  renderModalFoodList('');
  document.getElementById('addFoodModal').classList.add('active');
}

function closeModal() {
  document.getElementById('addFoodModal').classList.remove('active');
}

function renderModalFoodList(query) {
  const list = document.getElementById('modalFoodList');
  let foods = allFoods;
  if (query) {
    foods = allFoods.filter(f =>
      f.name.toLowerCase().includes(query.toLowerCase()) ||
      f.category.toLowerCase().includes(query.toLowerCase())
    );
  }

  list.innerHTML = foods.slice(0, 30).map(f => `
    <div class="modal-food-item" data-food-id="${f.id}">
      <div class="mfi-info">
        <span>${f.emoji}</span>
        <span>${f.name}</span>
      </div>
      <span class="mfi-cal">${f.calories} kcal</span>
    </div>
  `).join('');

  list.querySelectorAll('.modal-food-item').forEach(item => {
    item.addEventListener('click', () => {
      addFoodToMeal(activeModalSlot, parseInt(item.dataset.foodId));
      closeModal();
    });
  });
}

// ═════════════════════════════════════════════════════════
// DASHBOARD – Charts
// ═════════════════════════════════════════════════════════
function initDashboard() {
  refreshDashboard();
}

async function refreshDashboard() {
  try {
    const res = await fetch(`${API}/api/dashboard/summary`);
    const data = await res.json();
    if (data.success) {
      drawDonutChart(data.today);
      drawBarChart(data.weekly);
    }
  } catch (err) {
    console.error('Dashboard error:', err);
  }
}

function drawDonutChart(today) {
  const canvas = document.getElementById('macroDonutChart');
  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  canvas.width = 300 * dpr;
  canvas.height = 300 * dpr;
  canvas.style.width = '300px';
  canvas.style.height = '300px';
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, 300, 300);

  const { protein, carbs, fat } = today;
  const total = protein + carbs + fat;
  const cx = 150, cy = 150, r = 100, lw = 30;

  if (total === 0) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = lw;
    ctx.stroke();
    ctx.fillStyle = '#5a6380';
    ctx.font = '500 14px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('No data yet', cx, cy - 5);
    ctx.fillText('Add meals to see breakdown', cx, cy + 15);
    return;
  }

  const slices = [
    { value: protein * 4, color: '#00d4aa', label: 'Protein' },
    { value: carbs * 4, color: '#00b4d8', label: 'Carbs' },
    { value: fat * 9, color: '#ff8c42', label: 'Fat' },
  ];
  const totalCal = slices.reduce((s, x) => s + x.value, 0);
  let startAngle = -Math.PI / 2;

  slices.forEach(slice => {
    const angle = (slice.value / totalCal) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(cx, cy, r, startAngle, startAngle + angle);
    ctx.strokeStyle = slice.color;
    ctx.lineWidth = lw;
    ctx.lineCap = 'round';
    ctx.stroke();
    startAngle += angle + 0.04;
  });

  // Center text
  ctx.fillStyle = '#e8ecf4';
  ctx.font = 'bold 28px Outfit, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${totalCal}`, cx, cy - 2);
  ctx.fillStyle = '#5a6380';
  ctx.font = '500 13px Inter, sans-serif';
  ctx.fillText('kcal', cx, cy + 18);
}

function drawBarChart(weekly) {
  const canvas = document.getElementById('weeklyBarChart');
  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  canvas.width = 300 * dpr;
  canvas.height = 300 * dpr;
  canvas.style.width = '300px';
  canvas.style.height = '300px';
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, 300, 300);

  const maxCal = Math.max(...weekly.map(d => d.calories), 500);
  const barWidth = 28;
  const gap = (300 - 40 - 7 * barWidth) / 6;
  const chartBottom = 260;
  const chartTop = 30;
  const chartHeight = chartBottom - chartTop;

  weekly.forEach((day, i) => {
    const x = 20 + i * (barWidth + gap);
    const barH = maxCal > 0 ? (day.calories / maxCal) * chartHeight : 0;
    const y = chartBottom - barH;

    // Bar
    const grad = ctx.createLinearGradient(x, y, x, chartBottom);
    grad.addColorStop(0, '#00d4aa');
    grad.addColorStop(1, '#00b4d8');
    ctx.fillStyle = day.calories > 0 ? grad : 'rgba(255,255,255,0.06)';
    const minBarH = day.calories > 0 ? Math.max(barH, 4) : chartHeight;
    roundRect(ctx, x, day.calories > 0 ? chartBottom - minBarH : chartTop, barWidth, day.calories > 0 ? minBarH : chartHeight, 6);

    // Day label
    ctx.fillStyle = '#5a6380';
    ctx.font = '500 11px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(day.dayName, x + barWidth / 2, chartBottom + 18);

    // Value
    if (day.calories > 0) {
      ctx.fillStyle = '#e8ecf4';
      ctx.font = '600 10px Inter, sans-serif';
      ctx.fillText(day.calories, x + barWidth / 2, y - 8);
    }
  });
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x, y + h);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
  ctx.fill();
}

// ═════════════════════════════════════════════════════════
// CUSTOM FOOD & CSV IMPORT
// ═════════════════════════════════════════════════════════
function initCustomFoodModals() {
  // ── Custom Food Modal ──
  const cfModal = document.getElementById('customFoodModal');
  const cfClose = document.getElementById('customFoodClose');
  const cfForm = document.getElementById('customFoodForm');
  const openCfBtn = document.getElementById('openAddFoodBtn');

  openCfBtn.addEventListener('click', () => cfModal.classList.add('active'));
  cfClose.addEventListener('click', () => cfModal.classList.remove('active'));
  cfModal.addEventListener('click', (e) => { if (e.target === cfModal) cfModal.classList.remove('active'); });

  cfForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const body = {
      name: document.getElementById('cfName').value,
      emoji: document.getElementById('cfEmoji').value || '🍽️',
      category: document.getElementById('cfCategory').value,
      serving: document.getElementById('cfServing').value || '100g',
      calories: document.getElementById('cfCalories').value,
      protein: document.getElementById('cfProtein').value,
      carbs: document.getElementById('cfCarbs').value,
      fat: document.getElementById('cfFat').value,
      fiber: document.getElementById('cfFiber').value || 0,
      sodium: document.getElementById('cfSodium').value || 0,
    };

    try {
      const res = await fetch(`${API}/api/foods`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      const data = await res.json();
      if (data.success) {
        cfModal.classList.remove('active');
        cfForm.reset();
        await loadFoods(); // Refresh food grid
        document.getElementById('database').scrollIntoView({ behavior: 'smooth' });
      } else {
        alert(data.error || 'Failed to add food');
      }
    } catch (err) {
      console.error('Add food error:', err);
      alert('Failed to add food. Please try again.');
    }
  });

  // ── CSV Import Modal ──
  const csvModal = document.getElementById('csvImportModal');
  const csvClose = document.getElementById('csvImportClose');
  const csvBtn = document.getElementById('csvImportBtn');
  const csvFileInput = document.getElementById('csvFileInput');
  const openCsvBtn = document.getElementById('openCsvImportBtn');

  openCsvBtn.addEventListener('click', () => {
    csvModal.classList.add('active');
    document.getElementById('csvImportStatus').style.display = 'none';
  });
  csvClose.addEventListener('click', () => csvModal.classList.remove('active'));
  csvModal.addEventListener('click', (e) => { if (e.target === csvModal) csvModal.classList.remove('active'); });

  // File upload fills textarea (supports CSV & Excel)
  csvFileInput.addEventListener('change', () => {
    const file = csvFileInput.files[0];
    if (!file) return;
    
    const ext = file.name.split('.').pop().toLowerCase();
    
    if (ext === 'xlsx' || ext === 'xls') {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target.result);
          const workbook = XLSX.read(data, { type: 'array' });
          const firstSheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[firstSheetName];
          const csv = XLSX.utils.sheet_to_csv(worksheet);
          document.getElementById('csvTextarea').value = csv;
        } catch (err) {
          console.error('Excel parse error:', err);
          alert('Failed to read Excel file. Please ensure it is a valid .xlsx or .xls file.');
        }
      };
      reader.readAsArrayBuffer(file);
    } else {
      // Default to text (CSV)
      const reader = new FileReader();
      reader.onload = (e) => {
        document.getElementById('csvTextarea').value = e.target.result;
      };
      reader.readAsText(file);
    }
  });

  // Import button
  csvBtn.addEventListener('click', async () => {
    const csvData = document.getElementById('csvTextarea').value.trim();
    const statusEl = document.getElementById('csvImportStatus');

    if (!csvData) {
      statusEl.style.display = 'block';
      statusEl.style.background = 'rgba(255,100,100,0.15)';
      statusEl.style.color = '#ff6464';
      statusEl.textContent = 'Please paste CSV data or upload a file.';
      return;
    }

    try {
      const res = await fetch(`${API}/api/foods/import`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ csvData })
      });
      const data = await res.json();
      statusEl.style.display = 'block';

      if (data.success) {
        statusEl.style.background = 'rgba(0,212,170,0.15)';
        statusEl.style.color = '#00d4aa';
        statusEl.textContent = `✅ Successfully imported ${data.imported} food(s)!`;
        if (data.errors.length > 0) {
          statusEl.textContent += ` (${data.errors.length} row(s) skipped)`;
        }
        await loadFoods();
        setTimeout(() => {
          csvModal.classList.remove('active');
          document.getElementById('database').scrollIntoView({ behavior: 'smooth' });
        }, 1500);
      } else {
        statusEl.style.background = 'rgba(255,100,100,0.15)';
        statusEl.style.color = '#ff6464';
        statusEl.textContent = `❌ ${data.error}`;
      }
    } catch (err) {
      console.error('CSV import error:', err);
      statusEl.style.display = 'block';
      statusEl.style.background = 'rgba(255,100,100,0.15)';
      statusEl.style.color = '#ff6464';
      statusEl.textContent = 'Import failed. Please check your data format.';
    }
  });
}

// ── Delete Custom Food ──
async function deleteCustomFood(foodId, event) {
  event.stopPropagation(); // Prevent card click (analyze)
  if (!confirm('Delete this custom food?')) return;

  try {
    const res = await fetch(`${API}/api/foods/${foodId}`, { method: 'DELETE' });
    const data = await res.json();
    if (data.success) {
      await loadFoods();
    } else {
      alert(data.error || 'Failed to delete');
    }
  } catch (err) {
    console.error('Delete error:', err);
  }
}

// ═════════════════════════════════════════════════════════
// FOOD DATABASE – Grid & Search
// ═════════════════════════════════════════════════════════
function renderFoodGrid(foods) {
  const grid = document.getElementById('foodGrid');
  grid.innerHTML = foods.map(f => `
    <div class="db-food-card reveal" data-food-id="${f.id}">
      <div class="card-top">
        <span class="food-icon">${f.emoji}</span>
        <div style="flex:1">
          <div class="food-name">${f.name}</div>
          <div class="food-serving">${f.serving}${f.isCustom ? ' · <span style="color:var(--accent-green);font-weight:600">Custom</span>' : ''}</div>
        </div>
        ${f.isCustom ? `<button onclick="deleteCustomFood(${f.id}, event)" style="background:rgba(255,100,100,0.1);border:1px solid rgba(255,100,100,0.2);color:#ff6464;border-radius:50%;width:28px;height:28px;cursor:pointer;font-size:0.8rem;display:flex;align-items:center;justify-content:center;transition:all 0.2s" title="Delete custom food">×</button>` : ''}
      </div>
      <div class="card-macros">
        <div class="card-cal"><div class="cal-val">${f.calories}</div><div class="cal-lbl">Calories</div></div>
        <div class="card-macro"><div class="macro-val" style="color:#00d4aa">${f.protein}g</div><div class="macro-lbl">Protein</div></div>
        <div class="card-macro"><div class="macro-val" style="color:#00b4d8">${f.carbs}g</div><div class="macro-lbl">Carbs</div></div>
        <div class="card-macro"><div class="macro-val" style="color:#ff8c42">${f.fat}g</div><div class="macro-lbl">Fat</div></div>
      </div>
    </div>
  `).join('');

  // Click to analyze
  grid.querySelectorAll('.db-food-card').forEach(card => {
    card.addEventListener('click', () => {
      analyzeFood(parseInt(card.dataset.foodId));
      document.getElementById('analyzer').scrollIntoView({ behavior: 'smooth' });
    });
  });

  // Re-observe for scroll reveal
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('visible'); observer.unobserve(e.target); }
    });
  }, { threshold: 0.05 });

  grid.querySelectorAll('.reveal').forEach(el => observer.observe(el));
}

function initFoodSearch() {
  const input = document.getElementById('foodSearch');
  input.addEventListener('input', debounce(async () => {
    const q = input.value.trim();
    try {
      const res = await fetch(`${API}/api/foods?q=${encodeURIComponent(q)}`);
      const data = await res.json();
      renderFoodGrid(data.foods);
    } catch (err) {
      console.error('Search error:', err);
    }
  }, 300));
}

// ═════════════════════════════════════════════════════════
// CALCULATOR
// ═════════════════════════════════════════════════════════
function initCalculator() {
  // Gender toggle
  document.querySelectorAll('.gender-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.gender-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      selectedGender = btn.dataset.gender;
    });
  });

  document.getElementById('calcBtn').addEventListener('click', runCalculation);
}

async function runCalculation() {
  const age = parseInt(document.getElementById('calcAge').value);
  const height = parseInt(document.getElementById('calcHeight').value);
  const weight = parseFloat(document.getElementById('calcWeight').value);
  const activityLevel = document.getElementById('calcActivity').value;
  const goal = document.getElementById('calcGoal').value;

  if (!age || !height || !weight) {
    alert('Please fill in all fields.');
    return;
  }

  try {
    // Call both BMI and TDEE endpoints
    const [bmiRes, tdeeRes] = await Promise.all([
      fetch(`${API}/api/calculator/bmi`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ weight, height })
      }),
      fetch(`${API}/api/calculator/tdee`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ weight, height, age, gender: selectedGender, activityLevel, goal })
      })
    ]);

    const bmiData = await bmiRes.json();
    const tdeeData = await tdeeRes.json();

    if (bmiData.success && tdeeData.success) {
      renderCalcResults(bmiData, tdeeData);
    }
  } catch (err) {
    console.error('Calculation error:', err);
  }
}

function renderCalcResults(bmi, tdee) {
  const results = document.getElementById('calcResults');
  results.classList.add('active');

  // BMI
  document.getElementById('bmiValue').textContent = bmi.bmi;
  const cat = document.getElementById('bmiCategory');
  cat.textContent = bmi.category;
  cat.style.background = `${bmi.color}20`;
  cat.style.color = bmi.color;

  // Values
  document.getElementById('bmrValue').textContent = tdee.bmr;
  document.getElementById('tdeeValue').textContent = tdee.tdee;
  document.getElementById('targetCalValue').textContent = tdee.targetCalories;
  document.getElementById('targetCalLabel').textContent = tdee.goalLabel;
  document.getElementById('idealWeightValue').textContent = `${bmi.idealWeightRange.min}–${bmi.idealWeightRange.max}`;

  // Macro recommendations
  const macrosContainer = document.getElementById('calcMacros');
  const macros = tdee.macros;
  macrosContainer.innerHTML = `
    <div class="summary-macro-item">
      <div class="macro-dot" style="background:#00d4aa"></div>
      <div class="macro-info">
        <div class="macro-header"><span>Protein</span><span>${macros.protein.grams}g (${macros.protein.percent}%)</span></div>
        <div class="macro-bar"><div class="bar-fill" style="width:${macros.protein.percent}%;background:#00d4aa"></div></div>
      </div>
    </div>
    <div class="summary-macro-item">
      <div class="macro-dot" style="background:#00b4d8"></div>
      <div class="macro-info">
        <div class="macro-header"><span>Carbs</span><span>${macros.carbs.grams}g (${macros.carbs.percent}%)</span></div>
        <div class="macro-bar"><div class="bar-fill" style="width:${macros.carbs.percent}%;background:#00b4d8"></div></div>
      </div>
    </div>
    <div class="summary-macro-item">
      <div class="macro-dot" style="background:#ff8c42"></div>
      <div class="macro-info">
        <div class="macro-header"><span>Fat</span><span>${macros.fat.grams}g (${macros.fat.percent}%)</span></div>
        <div class="macro-bar"><div class="bar-fill" style="width:${macros.fat.percent}%;background:#ff8c42"></div></div>
      </div>
    </div>
  `;

  results.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// ═════════════════════════════════════════════════════════
// TIPS
// ═════════════════════════════════════════════════════════
async function loadTips() {
  try {
    const res = await fetch(`${API}/api/tips`);
    const data = await res.json();
    if (data.success) renderTips(data.tips);
  } catch (err) {
    console.error('Tips error:', err);
  }
}

function renderTips(tips) {
  const grid = document.getElementById('tipsGrid');
  grid.innerHTML = tips.map(tip => `
    <div class="tip-card glass-card reveal">
      <div class="tip-icon" style="background:${tip.color}15;color:${tip.color}">${tip.icon}</div>
      <h3>${tip.title}</h3>
      <p>${tip.description}</p>
    </div>
  `).join('');

  // Re-observe
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('visible'); observer.unobserve(e.target); }
    });
  }, { threshold: 0.1 });
  grid.querySelectorAll('.reveal').forEach(el => observer.observe(el));
}

// ═════════════════════════════════════════════════════════
// UTILITY
// ═════════════════════════════════════════════════════════
function debounce(fn, ms) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), ms);
  };
}
