/**
 * EcoTrack — Pelacak Jejak Karbon & Kebiasaan Hijau Harian
 * GDGoC Universitas Gunadarma | Week 2 — Tech for Good
 *
 * Arsitektur Vanilla JavaScript:
 * 1. EMISSION_CATALOG & ECO_HABITS : Data referensi faktor emisi & penghematan
 * 2. State & Storage Layer         : Membaca dan menyimpan data ke localStorage
 * 3. Calculation Engine (Pure)     : Menghitung emisi, penghematan, tren 7 hari
 * 4. UI Renderers                  : Memperbarui DOM & membuat grafik SVG dinamis
 * 5. Event Handlers                : Form, filter, target harian, demo, ekspor CSV
 */

(() => {
  "use strict";

  const STORAGE_KEY = "ecotrack_gdgoc_v1";

  /* --------------------------------------------------------------------------
     1. Katalog Faktor Emisi & Kebiasaan Hijau
     Satuan hasil: kg CO2e (kilogram karbon dioksida ekuivalen)
     -------------------------------------------------------------------------- */
  const CATEGORY_META = {
    transport: { label: "Transportasi", color: "#1e5f74" },
    energy: { label: "Energi", color: "#b86f14" },
    food: { label: "Pangan", color: "#2d7a47" },
    waste: { label: "Limbah", color: "#7a4b7d" }
  };

  const EMISSION_CATALOG = {
    transport: [
      { id: "motor", name: "Sepeda Motor (BBM)", unit: "km", factor: 0.072, defaultQty: 10 },
      { id: "car", name: "Mobil Pribadi (Bensin)", unit: "km", factor: 0.192, defaultQty: 10 },
      { id: "ojol", name: "Ojek / Taksi Online", unit: "km", factor: 0.125, defaultQty: 8 },
      { id: "bus", name: "Bus / TransJakarta", unit: "km", factor: 0.045, defaultQty: 12 },
      { id: "krl", name: "KRL Commuter Line", unit: "km", factor: 0.028, defaultQty: 15 }
    ],
    energy: [
      { id: "ac", name: "AC Kamar (1 PK)", unit: "jam", factor: 0.62, defaultQty: 4 },
      { id: "laptop", name: "Laptop / PC Kerja", unit: "jam", factor: 0.055, defaultQty: 6 },
      { id: "lamp", name: "Lampu LED Ruangan", unit: "jam", factor: 0.012, defaultQty: 8 },
      { id: "washer", name: "Mesin Cuci / Setrika", unit: "jam", factor: 0.45, defaultQty: 1 }
    ],
    food: [
      { id: "beef", name: "Menu Daging Sapi (1 porsi)", unit: "porsi", factor: 3.3, defaultQty: 1 },
      { id: "chicken", name: "Menu Daging Ayam (1 porsi)", unit: "porsi", factor: 0.85, defaultQty: 1 },
      { id: "fish", name: "Menu Ikan / Telur (1 porsi)", unit: "porsi", factor: 0.55, defaultQty: 1 },
      { id: "plant", name: "Menu Nabati / Tahu-Tempe (1 porsi)", unit: "porsi", factor: 0.25, defaultQty: 1 },
      { id: "coffee", name: "Kopi Susu Kemasan / Kafe", unit: "gelas", factor: 0.32, defaultQty: 1 }
    ],
    waste: [
      { id: "plastic_bag", name: "Kantong Plastik Sekali Pakai", unit: "buah", factor: 0.033, defaultQty: 2 },
      { id: "plastic_bottle", name: "Botol Minum Plastik (600ml)", unit: "botol", factor: 0.082, defaultQty: 2 },
      { id: "styrofoam", name: "Kemasan Makanan Sekali Pakai", unit: "bungkus", factor: 0.11, defaultQty: 1 },
      { id: "food_waste", name: "Sisa Makanan Terbuang", unit: "porsi", factor: 0.45, defaultQty: 1 }
    ]
  };

  const ECO_HABITS = [
    {
      id: "tumbler",
      title: "Membawa tumbler & wadah makan sendiri",
      detail: "Menghindari botol & kemasan plastik sekali pakai",
      savedKg: 0.22
    },
    {
      id: "public_transit",
      title: "Jalan kaki, bersepeda, atau naik KRL/TransJakarta",
      detail: "Menggantikan perjalanan kendaraan pribadi",
      savedKg: 0.65
    },
    {
      id: "ac_saving",
      title: "Atur AC 25-26°C atau matikan saat ruangan kosong",
      detail: "Menghemat konsumsi listrik harian",
      savedKg: 0.55
    },
    {
      id: "plant_meal",
      title: "Minimal 1 kali makan berbasis nabati hari ini",
      detail: "Tahu, tempe, sayur tanpa daging merah",
      savedKg: 0.70
    },
    {
      id: "no_plastic",
      title: "Menolak kantong plastik belanja",
      detail: "Memakai tas belanja kain (tote bag)",
      savedKg: 0.12
    },
    {
      id: "unplug",
      title: "Cabut charger & matikan perangkat standby",
      detail: "Mengurangi vampire power di kamar/kost",
      savedKg: 0.18
    }
  ];

  const RECOMMENDATIONS = {
    transport: {
      title: "Transportasi jadi penyumbang emisi terbesar hari ini",
      text: "Coba alihkan 1 rute perjalanan harian ke KRL/TransJakarta atau berbagi kendaraan (carpooling) bersama teman kampus.",
      impact: "Potensi hemat: hingga 0.8 - 1.5 kg CO2e per perjalanan PP."
    },
    energy: {
      title: "Konsumsi listrik mendominasi jejak karbon hari ini",
      text: "Naikkan suhu AC ke 25-26°C, gunakan timer saat tidur, dan manfaatkan cahaya alami di siang hari.",
      impact: "Potensi hemat: ~0.6 kg CO2e setiap pengurangan 1 jam pemakaian AC."
    },
    food: {
      title: "Pilihan makanan menyumbang porsi emisi tertinggi",
      text: "Mengganti 1 porsi daging sapi dengan ayam, ikan, atau lauk nabati (tahu/tempe) menurunkan emisi pangan secara signifikan.",
      impact: "Potensi hemat: ~2.4 - 3.0 kg CO2e per porsi penggantian."
    },
    waste: {
      title: "Limbah kemasan sekali pakai cukup tinggi hari ini",
      text: "Siapkan tumbler dan tas lipat di dalam tas harian agar tidak perlu membeli air botolan atau kantong plastik.",
      impact: "Potensi hemat: ~0.25 kg CO2e setiap hari dan mengurangi sampah plastik."
    },
    empty: {
      title: "Mulai catat aktivitas pertama hari ini",
      text: "Masukkan aktivitas transportasi, pemakaian listrik, atau makanan Anda di panel kiri. EcoTrack akan otomatis menghitung jejak karbon dan menyusun saran hemat emisi.",
      impact: "Rata-rata target ramah lingkungan harian: 5.0 - 6.0 kg CO2e."
    }
  };

  /* --------------------------------------------------------------------------
     2. Utility Tanggal & State Persistence (localStorage)
     -------------------------------------------------------------------------- */
  function getDateKey(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  function formatIndonesianDate(date = new Date()) {
    return new Intl.DateTimeFormat("id-ID", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric"
    }).format(date);
  }

  function getLast7DateKeys() {
    const keys = [];
    const today = new Date();
    for (let offset = 6; offset >= 0; offset -= 1) {
      const d = new Date(today);
      d.setDate(today.getDate() - offset);
      keys.push({
        key: getDateKey(d),
        shortLabel: new Intl.DateTimeFormat("id-ID", { weekday: "short" }).format(d),
        dayNum: d.getDate()
      });
    }
    return keys;
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return { dailyTarget: 6.0, activities: [], habitsByDate: {} };
      }
      const parsed = JSON.parse(raw);
      return {
        dailyTarget: typeof parsed.dailyTarget === "number" && parsed.dailyTarget > 0 ? parsed.dailyTarget : 6.0,
        activities: Array.isArray(parsed.activities) ? parsed.activities : [],
        habitsByDate: parsed.habitsByDate && typeof parsed.habitsByDate === "object" ? parsed.habitsByDate : {}
      };
    } catch {
      return { dailyTarget: 6.0, activities: [], habitsByDate: {} };
    }
  }

  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  let state = loadState();
  let activeFilter = "all";
  const todayKey = getDateKey();

  /* --------------------------------------------------------------------------
     3. Pure Calculation Functions
     -------------------------------------------------------------------------- */
  function getActivitiesForDate(dateKey) {
    return state.activities.filter((item) => item.dateKey === dateKey);
  }

  function getCheckedHabitsForDate(dateKey) {
    return Array.isArray(state.habitsByDate[dateKey]) ? state.habitsByDate[dateKey] : [];
  }

  function computeDaySummary(dateKey) {
    const entries = getActivitiesForDate(dateKey);
    const gross = entries.reduce((sum, item) => sum + item.emissionKg, 0);

    const checkedIds = getCheckedHabitsForDate(dateKey);
    const saved = ECO_HABITS
      .filter((h) => checkedIds.includes(h.id))
      .reduce((sum, h) => sum + h.savedKg, 0);

    const net = Math.max(0, gross - saved);

    const byCategory = { transport: 0, energy: 0, food: 0, waste: 0 };
    entries.forEach((item) => {
      if (Object.prototype.hasOwnProperty.call(byCategory, item.category)) {
        byCategory[item.category] += item.emissionKg;
      }
    });

    return { gross, saved, net, byCategory, count: entries.length };
  }

  function findPreset(category, presetId) {
    const list = EMISSION_CATALOG[category] || [];
    return list.find((p) => p.id === presetId) || list[0];
  }

  /* --------------------------------------------------------------------------
     4. DOM References
     -------------------------------------------------------------------------- */
  const els = {
    todayDateLabel: document.getElementById("today-date-label"),
    dailyTargetInput: document.getElementById("daily-target-input"),
    btnSaveTarget: document.getElementById("btn-save-target"),
    todayNetValue: document.getElementById("today-net-value"),
    todayGrossValue: document.getElementById("today-gross-value"),
    todaySavedValue: document.getElementById("today-saved-value"),
    budgetStatusPill: document.getElementById("budget-status-pill"),
    budgetProgressbar: document.getElementById("budget-progressbar"),
    budgetProgressFill: document.getElementById("budget-progress-fill"),
    budgetCaptionText: document.getElementById("budget-caption-text"),
    budgetPercentLabel: document.getElementById("budget-percent-label"),

    activityForm: document.getElementById("activity-form"),
    categoryRadios: document.querySelectorAll('input[name="category"]'),
    presetSelect: document.getElementById("activity-preset"),
    qtyInput: document.getElementById("activity-qty"),
    qtyUnitLabel: document.getElementById("qty-unit-label"),
    noteInput: document.getElementById("activity-note"),
    formError: document.getElementById("form-error"),
    liveEstimateValue: document.getElementById("live-estimate-value"),
    liveFormulaText: document.getElementById("live-formula-text"),

    weeklyChartContainer: document.getElementById("weekly-chart-container"),
    weeklyAvgLabel: document.getElementById("weekly-avg-label"),

    habitList: document.getElementById("habit-list"),
    habitCounter: document.getElementById("habit-counter"),
    habitTotalSaved: document.getElementById("habit-total-saved"),

    recommendationBox: document.getElementById("recommendation-box"),
    categoryShareList: document.getElementById("category-share-list"),

    filterButtons: document.querySelectorAll(".filter-btn"),
    historyListWrapper: document.getElementById("history-list-wrapper"),
    btnExportCsv: document.getElementById("btn-export-csv"),
    btnClearToday: document.getElementById("btn-clear-today"),
    btnLoadDemo: document.getElementById("btn-load-demo"),
    toastRegion: document.getElementById("toast-region")
  };

  /* --------------------------------------------------------------------------
     5. Toast Helper
     -------------------------------------------------------------------------- */
  function showToast(message) {
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;
    els.toastRegion.appendChild(toast);
    window.setTimeout(() => {
      toast.remove();
    }, 2800);
  }

  /* --------------------------------------------------------------------------
     6. Form Preset & Live Estimate
     -------------------------------------------------------------------------- */
  function getSelectedCategory() {
    const checked = document.querySelector('input[name="category"]:checked');
    return checked ? checked.value : "transport";
  }

  function populatePresetOptions(category) {
    const items = EMISSION_CATALOG[category] || [];
    els.presetSelect.innerHTML = "";
    items.forEach((item) => {
      const opt = document.createElement("option");
      opt.value = item.id;
      opt.textContent = `${item.name} (${item.factor} kg CO2e/${item.unit})`;
      els.presetSelect.appendChild(opt);
    });
    if (items[0]) {
      els.qtyInput.value = items[0].defaultQty;
    }
    updateLiveEstimate();
  }

  function updateLiveEstimate() {
    const category = getSelectedCategory();
    const preset = findPreset(category, els.presetSelect.value);
    if (!preset) return;

    els.qtyUnitLabel.textContent = preset.unit;
    const qty = parseFloat(els.qtyInput.value);
    const validQty = Number.isFinite(qty) && qty > 0 ? qty : 0;
    const emission = validQty * preset.factor;

    els.liveEstimateValue.innerHTML = `${emission.toFixed(2)} kg CO<sub>2</sub>e`;
    els.liveFormulaText.textContent = `${validQty} ${preset.unit} × ${preset.factor} kg`;
  }

  /* --------------------------------------------------------------------------
     7. Renderers
     -------------------------------------------------------------------------- */
  function renderOverview() {
    const summary = computeDaySummary(todayKey);
    const target = state.dailyTarget;
    const rawRatio = target > 0 ? (summary.net / target) * 100 : 0;
    const clampedPct = Math.min(100, Math.round(rawRatio));

    els.todayDateLabel.textContent = formatIndonesianDate(new Date());
    els.dailyTargetInput.value = target.toFixed(1);

    els.todayNetValue.textContent = summary.net.toFixed(2);
    els.todayGrossValue.textContent = `${summary.gross.toFixed(2)} kg`;
    els.todaySavedValue.textContent = `-${summary.saved.toFixed(2)} kg`;

    els.budgetProgressbar.setAttribute("aria-valuenow", String(Math.round(rawRatio)));
    els.budgetProgressFill.style.width = `${clampedPct}%`;
    els.budgetPercentLabel.textContent = `${Math.round(rawRatio)}% dari ${target.toFixed(1)} kg`;

    els.budgetProgressFill.classList.remove("is-warning", "is-over");
    els.budgetStatusPill.classList.remove("is-warning", "is-over");

    if (summary.net === 0 && summary.count === 0) {
      els.budgetStatusPill.textContent = "Belum tercatat";
      els.budgetCaptionText.textContent = "Catat aktivitas pertama Anda atau klik 'Muat Data Demo' untuk melihat simulasi.";
    } else if (rawRatio <= 75) {
      els.budgetStatusPill.textContent = "Di bawah target";
      const remaining = Math.max(0, target - summary.net);
      els.budgetCaptionText.textContent = `Bagus! Masih tersisa ruang ${remaining.toFixed(2)} kg CO2e di bawah target harian.`;
    } else if (rawRatio <= 100) {
      els.budgetProgressFill.classList.add("is-warning");
      els.budgetStatusPill.classList.add("is-warning");
      els.budgetStatusPill.textContent = "Mendekati batas";
      const remaining = Math.max(0, target - summary.net);
      els.budgetCaptionText.textContent = `Perhatian: tersisa ${remaining.toFixed(2)} kg CO2e sebelum menyentuh batas target.`;
    } else {
      els.budgetProgressFill.classList.add("is-over");
      els.budgetStatusPill.classList.add("is-over");
      els.budgetStatusPill.textContent = "Melebihi target";
      const over = summary.net - target;
      els.budgetCaptionText.textContent = `Melebihi target sebesar ${over.toFixed(2)} kg CO2e. Centang kebiasaan hijau atau kurangi aktivitas beremisi tinggi.`;
    }
  }

  function renderHabits() {
    const checkedIds = getCheckedHabitsForDate(todayKey);
    els.habitList.innerHTML = "";

    ECO_HABITS.forEach((habit) => {
      const isChecked = checkedIds.includes(habit.id);
      const li = document.createElement("li");

      const label = document.createElement("label");
      label.className = `habit-item${isChecked ? " is-checked" : ""}`;

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.checked = isChecked;
      checkbox.setAttribute("data-habit-id", habit.id);

      const content = document.createElement("span");
      content.className = "habit-content";
      content.innerHTML = `
        <span class="habit-title">${habit.title}</span>
        <span class="habit-meta">${habit.detail}</span>
      `;

      const saving = document.createElement("span");
      saving.className = "habit-saving mono";
      saving.textContent = `-${habit.savedKg.toFixed(2)} kg`;

      label.append(checkbox, content, saving);
      li.appendChild(label);
      els.habitList.appendChild(li);
    });

    const totalSaved = ECO_HABITS
      .filter((h) => checkedIds.includes(h.id))
      .reduce((sum, h) => sum + h.savedKg, 0);

    els.habitCounter.textContent = `${checkedIds.length} / ${ECO_HABITS.length}`;
    els.habitTotalSaved.innerHTML = `${totalSaved.toFixed(2)} kg CO<sub>2</sub>e`;
  }

  function renderRecommendationAndShare() {
    const summary = computeDaySummary(todayKey);
    const categories = Object.keys(CATEGORY_META);

    let topCategory = "empty";
    let maxVal = 0;
    categories.forEach((cat) => {
      if (summary.byCategory[cat] > maxVal) {
        maxVal = summary.byCategory[cat];
        topCategory = cat;
      }
    });

    const rec = RECOMMENDATIONS[topCategory];
    els.recommendationBox.innerHTML = `
      <h3 class="recommendation-title">${rec.title}</h3>
      <p class="recommendation-text">${rec.text}</p>
      <p class="recommendation-impact">${rec.impact}</p>
    `;

    // Category proportion bars
    els.categoryShareList.innerHTML = "";
    if (summary.gross <= 0) return;

    categories.forEach((cat) => {
      const val = summary.byCategory[cat];
      const pct = summary.gross > 0 ? Math.round((val / summary.gross) * 100) : 0;
      const meta = CATEGORY_META[cat];

      const row = document.createElement("div");
      row.className = "share-row";
      row.innerHTML = `
        <div class="share-row-head">
          <span>${meta.label}</span>
          <span class="mono">${val.toFixed(2)} kg (${pct}%)</span>
        </div>
        <div class="share-bar-bg">
          <div class="share-bar-fill" style="width: ${pct}%; background-color: ${meta.color};"></div>
        </div>
      `;
      els.categoryShareList.appendChild(row);
    });
  }

  function renderWeeklyChart() {
    const days = getLast7DateKeys();
    const series = days.map((d) => ({
      ...d,
      net: computeDaySummary(d.key).net
    }));

    const avg = series.reduce((s, d) => s + d.net, 0) / series.length;
    els.weeklyAvgLabel.textContent = `Rata-rata: ${avg.toFixed(2)} kg/hari`;

    const target = state.dailyTarget;
    const maxVal = Math.max(target * 1.25, ...series.map((s) => s.net), 2);

    const width = 560;
    const height = 210;
    const padLeft = 36;
    const padRight = 16;
    const padTop = 22;
    const padBottom = 34;
    const chartW = width - padLeft - padRight;
    const chartH = height - padTop - padBottom;

    const slotW = chartW / series.length;
    const barW = Math.min(38, slotW * 0.56);

    const yFor = (v) => padTop + chartH - (v / maxVal) * chartH;
    const targetY = yFor(target);

    const gridSteps = [0, maxVal * 0.5, maxVal];
    const gridLinesSvg = gridSteps
      .map((val) => {
        const y = yFor(val);
        return `
          <line x1="${padLeft}" y1="${y}" x2="${width - padRight}" y2="${y}" stroke="#e2eae5" stroke-width="1" />
          <text x="${padLeft - 6}" y="${y + 4}" text-anchor="end" font-size="10" fill="#55695d" font-family="IBM Plex Mono, monospace">${val.toFixed(1)}</text>
        `;
      })
      .join("");

    const barsSvg = series
      .map((d, idx) => {
        const cx = padLeft + idx * slotW + slotW / 2;
        const x = cx - barW / 2;
        const y = yFor(d.net);
        const barH = Math.max(2, padTop + chartH - y);
        const isOver = d.net > target;
        const fill = d.net === 0 ? "#d6dcd5" : isOver ? "#c0392b" : "#1b6b3e";
        const isToday = d.key === todayKey;

        return `
          <g class="chart-bar">
            <title>${d.shortLabel} (${d.key}): ${d.net.toFixed(2)} kg CO2e</title>
            <rect x="${x}" y="${y}" width="${barW}" height="${barH}" rx="4" fill="${fill}" />
            <text x="${cx}" y="${Math.max(12, y - 6)}" text-anchor="middle" font-size="10" font-weight="600" fill="#132018" stroke="#ffffff" stroke-width="3" paint-order="stroke" font-family="IBM Plex Mono, monospace">
              ${d.net > 0 ? d.net.toFixed(1) : ""}
            </text>
            <text x="${cx}" y="${height - 12}" text-anchor="middle" font-size="11" font-weight="${isToday ? "700" : "500"}" fill="${isToday ? "#166534" : "#3f5246"}" font-family="IBM Plex Sans, sans-serif">
              ${isToday ? "Hari ini" : d.shortLabel}
            </text>
          </g>
        `;
      })
      .join("");

    els.weeklyChartContainer.innerHTML = `
      <svg class="chart-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="Grafik batang tren emisi karbon 7 hari terakhir dengan rata-rata ${avg.toFixed(2)} kg CO2e per hari">
        ${gridLinesSvg}
        ${barsSvg}
        <line x1="${padLeft}" y1="${targetY}" x2="${width - padRight}" y2="${targetY}" stroke="#c9821a" stroke-width="1.75" stroke-dasharray="5 4" />
        <text x="${width - padRight}" y="${targetY - 5}" text-anchor="end" font-size="10" font-weight="600" fill="#854d0e" font-family="IBM Plex Mono, monospace">Target ${target.toFixed(1)} kg</text>
      </svg>
    `;
  }

  function renderHistory() {
    const todayEntries = getActivitiesForDate(todayKey)
      .slice()
      .sort((a, b) => b.createdAt - a.createdAt);

    const filtered = activeFilter === "all"
      ? todayEntries
      : todayEntries.filter((item) => item.category === activeFilter);

    if (filtered.length === 0) {
      els.historyListWrapper.innerHTML = `
        <div class="empty-state">
          <h3>Belum ada aktivitas ${activeFilter === "all" ? "hari ini" : `di kategori ${CATEGORY_META[activeFilter].label}`}</h3>
          <p>Gunakan formulir <strong>Catat Aktivitas Emisi</strong> di atas untuk menambahkan data, atau tekan <strong>Muat Data Demo</strong> untuk melihat contoh lengkap.</p>
        </div>
      `;
      return;
    }

    const rowsHtml = filtered
      .map((entry) => {
        const catMeta = CATEGORY_META[entry.category] || { label: entry.category };
        const timeStr = new Intl.DateTimeFormat("id-ID", {
          hour: "2-digit",
          minute: "2-digit"
        }).format(new Date(entry.createdAt));

        return `
          <tr>
            <td class="mono">${timeStr}</td>
            <td><span class="cat-badge" data-cat="${entry.category}">${catMeta.label}</span></td>
            <td>
              <strong>${escapeHtml(entry.presetName)}</strong>
              ${entry.note ? `<span class="entry-note">${escapeHtml(entry.note)}</span>` : ""}
            </td>
            <td class="mono">${entry.quantity} ${escapeHtml(entry.unit)}</td>
            <td class="mono"><strong>${entry.emissionKg.toFixed(2)} kg</strong></td>
            <td>
              <button type="button" class="btn-icon-delete" data-delete-id="${entry.id}" aria-label="Hapus aktivitas ${escapeHtml(entry.presetName)}" title="Hapus">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>
                </svg>
              </button>
            </td>
          </tr>
        `;
      })
      .join("");

    els.historyListWrapper.innerHTML = `
      <div class="history-table-wrap">
        <table class="history-table">
          <thead>
            <tr>
              <th>Waktu</th>
              <th>Kategori</th>
              <th>Aktivitas</th>
              <th>Jumlah</th>
              <th>Emisi (CO<sub>2</sub>e)</th>
              <th aria-label="Aksi"></th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
          </tbody>
        </table>
      </div>
    `;
  }

  function escapeHtml(str) {
    return String(str)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  }

  function renderAll() {
    renderOverview();
    renderHabits();
    renderRecommendationAndShare();
    renderWeeklyChart();
    renderHistory();
  }

  /* --------------------------------------------------------------------------
     8. Demo Data Generator & CSV Export
     -------------------------------------------------------------------------- */
  function loadDemoData() {
    const days = getLast7DateKeys();
    const demoActivities = [];
    const demoHabits = {};

    const sampleDays = [
      { motor: 14, ac: 5, food: "chicken", waste: 2, habits: ["tumbler", "no_plastic"] },
      { motor: 18, ac: 6, food: "beef", waste: 3, habits: ["unplug"] },
      { motor: 10, ac: 4, food: "fish", waste: 1, habits: ["tumbler", "ac_saving", "no_plastic"] },
      { motor: 8, ac: 3, food: "plant", waste: 1, habits: ["tumbler", "public_transit", "plant_meal", "unplug"] },
      { motor: 16, ac: 5, food: "chicken", waste: 2, habits: ["tumbler", "ac_saving"] },
      { motor: 12, ac: 4, food: "fish", waste: 1, habits: ["tumbler", "no_plastic", "unplug"] },
      { motor: 12, ac: 4, food: "chicken", waste: 1, habits: ["tumbler", "ac_saving", "no_plastic"] }
    ];

    const now = Date.now();

    days.forEach((day, idx) => {
      const cfg = sampleDays[idx];
      const baseTime = now - (6 - idx) * 86400000;

      const motorPreset = findPreset("transport", "motor");
      const acPreset = findPreset("energy", "ac");
      const foodPreset = findPreset("food", cfg.food);
      const wastePreset = findPreset("waste", "plastic_bottle");

      demoActivities.push(
        {
          id: `demo-${day.key}-1`,
          dateKey: day.key,
          createdAt: baseTime - 7200000,
          category: "transport",
          presetId: motorPreset.id,
          presetName: motorPreset.name,
          unit: motorPreset.unit,
          factor: motorPreset.factor,
          quantity: cfg.motor,
          emissionKg: Number((cfg.motor * motorPreset.factor).toFixed(3)),
          note: "Perjalanan PP kampus Gunadarma"
        },
        {
          id: `demo-${day.key}-2`,
          dateKey: day.key,
          createdAt: baseTime - 3600000,
          category: "energy",
          presetId: acPreset.id,
          presetName: acPreset.name,
          unit: acPreset.unit,
          factor: acPreset.factor,
          quantity: cfg.ac,
          emissionKg: Number((cfg.ac * acPreset.factor).toFixed(3)),
          note: "Pemakaian AC ruang belajar"
        },
        {
          id: `demo-${day.key}-3`,
          dateKey: day.key,
          createdAt: baseTime - 1800000,
          category: "food",
          presetId: foodPreset.id,
          presetName: foodPreset.name,
          unit: foodPreset.unit,
          factor: foodPreset.factor,
          quantity: 1,
          emissionKg: Number(foodPreset.factor.toFixed(3)),
          note: "Makan siang kantin"
        },
        {
          id: `demo-${day.key}-4`,
          dateKey: day.key,
          createdAt: baseTime - 600000,
          category: "waste",
          presetId: wastePreset.id,
          presetName: wastePreset.name,
          unit: wastePreset.unit,
          factor: wastePreset.factor,
          quantity: cfg.waste,
          emissionKg: Number((cfg.waste * wastePreset.factor).toFixed(3)),
          note: "Minuman kemasan"
        }
      );

      demoHabits[day.key] = cfg.habits;
    });

    state = {
      dailyTarget: 5.5,
      activities: demoActivities,
      habitsByDate: demoHabits
    };
    saveState();
    renderAll();
    showToast("Data demo 7 hari berhasil dimuat.");
  }

  function exportTodayCsv() {
    const entries = getActivitiesForDate(todayKey);
    if (entries.length === 0) {
      showToast("Belum ada data hari ini untuk diekspor.");
      return;
    }

    const header = ["Tanggal", "Kategori", "Aktivitas", "Jumlah", "Satuan", "Faktor Emisi", "Emisi (kg CO2e)", "Catatan"];
    const rows = entries.map((e) => [
      e.dateKey,
      CATEGORY_META[e.category]?.label || e.category,
      `"${e.presetName.replaceAll('"', '""')}"`,
      e.quantity,
      e.unit,
      e.factor,
      e.emissionKg.toFixed(3),
      `"${(e.note || "").replaceAll('"', '""')}"`
    ]);

    const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `ecotrack-${todayKey}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast("Laporan CSV hari ini berhasil diunduh.");
  }

  /* --------------------------------------------------------------------------
     9. Event Listeners
     -------------------------------------------------------------------------- */
  els.categoryRadios.forEach((radio) => {
    radio.addEventListener("change", () => {
      populatePresetOptions(radio.value);
    });
  });

  els.presetSelect.addEventListener("change", () => {
    const preset = findPreset(getSelectedCategory(), els.presetSelect.value);
    if (preset) {
      els.qtyInput.value = preset.defaultQty;
    }
    updateLiveEstimate();
  });

  els.qtyInput.addEventListener("input", updateLiveEstimate);

  els.activityForm.addEventListener("submit", (event) => {
    event.preventDefault();
    els.formError.hidden = true;

    const category = getSelectedCategory();
    const preset = findPreset(category, els.presetSelect.value);
    const quantity = parseFloat(els.qtyInput.value);
    const note = els.noteInput.value.trim();

    if (!preset || !Number.isFinite(quantity) || quantity <= 0) {
      els.formError.textContent = "Masukkan jumlah aktivitas yang valid (lebih dari 0).";
      els.formError.hidden = false;
      els.qtyInput.focus();
      return;
    }

    const emissionKg = Number((quantity * preset.factor).toFixed(3));
    const newEntry = {
      id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      dateKey: todayKey,
      createdAt: Date.now(),
      category,
      presetId: preset.id,
      presetName: preset.name,
      unit: preset.unit,
      factor: preset.factor,
      quantity,
      emissionKg,
      note
    };

    state.activities.push(newEntry);
    saveState();

    els.noteInput.value = "";
    renderAll();
    showToast(`+${emissionKg.toFixed(2)} kg CO2e ditambahkan (${preset.name}).`);
  });

  els.btnSaveTarget.addEventListener("click", () => {
    const val = parseFloat(els.dailyTargetInput.value);
    if (!Number.isFinite(val) || val < 1 || val > 50) {
      showToast("Target harian harus antara 1.0 hingga 50.0 kg CO2e.");
      els.dailyTargetInput.value = state.dailyTarget.toFixed(1);
      return;
    }
    state.dailyTarget = Number(val.toFixed(1));
    saveState();
    renderAll();
    showToast(`Target harian diperbarui ke ${state.dailyTarget.toFixed(1)} kg CO2e.`);
  });

  els.habitList.addEventListener("change", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLInputElement) || target.type !== "checkbox") return;

    const habitId = target.getAttribute("data-habit-id");
    if (!habitId) return;

    const current = new Set(getCheckedHabitsForDate(todayKey));
    if (target.checked) {
      current.add(habitId);
    } else {
      current.delete(habitId);
    }

    state.habitsByDate[todayKey] = Array.from(current);
    saveState();
    renderAll();
  });

  els.filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeFilter = btn.getAttribute("data-filter") || "all";
      els.filterButtons.forEach((b) => b.classList.toggle("is-active", b === btn));
      renderHistory();
    });
  });

  els.historyListWrapper.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-delete-id]");
    if (!btn) return;
    const id = btn.getAttribute("data-delete-id");
    state.activities = state.activities.filter((item) => item.id !== id);
    saveState();
    renderAll();
    showToast("Aktivitas dihapus dari riwayat.");
  });

  els.btnClearToday.addEventListener("click", () => {
    const todayCount = getActivitiesForDate(todayKey).length;
    if (todayCount === 0 && getCheckedHabitsForDate(todayKey).length === 0) {
      showToast("Tidak ada data hari ini untuk dihapus.");
      return;
    }
    state.activities = state.activities.filter((item) => item.dateKey !== todayKey);
    delete state.habitsByDate[todayKey];
    saveState();
    renderAll();
    showToast("Seluruh catatan hari ini telah dibersihkan.");
  });

  els.btnExportCsv.addEventListener("click", exportTodayCsv);
  els.btnLoadDemo.addEventListener("click", loadDemoData);

  /* --------------------------------------------------------------------------
     10. Inisialisasi Awal
     -------------------------------------------------------------------------- */
  populatePresetOptions("transport");
  if (new URLSearchParams(window.location.search).get("demo") === "1" && state.activities.length === 0) {
    loadDemoData();
  } else {
    renderAll();
  }
})();
