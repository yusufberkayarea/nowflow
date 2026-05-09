/* =============================================
   panel.js — Sağ Panel Sekmeleri
   Notlar / Özet / İstatistik tab'larını render eder.
   ============================================= */

/* ─── Notlar Sekmesi ─────────────────────────── */
function buildNotesPanel() {
  const items = MOCK_NOTES.map(note => {
    const time = note.time
      ? `${note.time} · ${note.contentTitle}`
      : `${note.date} · ${note.contentTitle}`;
    const sourceRef = note.source
      ? `<span class="note-source-ref">${note.source}</span>`
      : '';
    return `
      <div class="note-item ${note.highlight ? 'highlight' : ''}">
        <p class="note-time">${time}</p>
        <p class="note-text">${note.text}</p>
        ${sourceRef}
      </div>
    `;
  }).join('');

  return `
    <div class="tab-panel active" id="tab-notes">
      <p style="font-size:11px;color:var(--text3);margin-bottom:10px">
        🎧 Şu an dinliyorsun: <span style="color:var(--text2)">Software Eng. Daily</span>
      </p>

      <div class="note-input-area">
        <textarea
          class="note-textarea"
          id="noteInput"
          placeholder="Not al... (ör: API Gateway'de circuit breaker pattern kritik — 34:12'de bahsediliyor)"
        ></textarea>
        <div class="note-input-footer">
          <span class="note-hint" id="noteTimestamp">Otomatik zaman damgası: 34:12</span>
          <button class="note-save-btn" id="noteSaveBtn">Kaydet</button>
        </div>
      </div>

      <div class="notes-header">
        <span>Bugünkü notlar (${MOCK_NOTES.length})</span>
        <a href="#">Tümü →</a>
      </div>

      <div id="notesList">${items}</div>
    </div>
  `;
}

/* ─── Özet Sekmesi ───────────────────────────── */
function buildDigestPanel() {
  const d = MOCK_DIGEST.current;
  const topics = d.topics.map(t => `<span class="digest-topic">${t}</span>`).join('');
  const history = MOCK_DIGEST.history.map(h => `
    <div class="digest-history-item">
      <p class="digest-history-title">${h.period}</p>
      <p class="digest-history-sub">${h.summary} · ${h.noteCount} not</p>
    </div>
  `).join('');

  return `
    <div class="tab-panel" id="tab-digest">
      <div class="digest-card">
        <div class="digest-header">
          <div class="digest-icon">✨</div>
          <div>
            <p class="digest-title">Haftalık Öğrenme Özeti</p>
            <p class="digest-subtitle">${d.period} · ${d.noteCount} not · ${d.contentCount} içerik</p>
          </div>
        </div>
        <p class="digest-body">${d.summary}</p>
        <div class="digest-topics">${topics}</div>
        <div class="digest-actions">
          <button class="digest-action-btn primary">🎧 Podcast Olarak Dinle</button>
          <button class="digest-action-btn">📄 Oku</button>
        </div>
      </div>

      <p style="font-size:11px;color:var(--text3);margin-bottom:8px">Önceki özetler</p>
      ${history}
    </div>
  `;
}

/* ─── İstatistik Sekmesi ─────────────────────── */
function buildStatsPanel() {
  const s = MOCK_STATS;
  const bars = s.weekly.map(d => `
    <div class="bar-row">
      <span class="bar-day">${d.day}</span>
      <div class="bar-track">
        <div class="bar-fill" style="width:${d.pct}%;background:${d.color}"></div>
      </div>
      <span class="bar-label">${d.minutes} dk</span>
    </div>
  `).join('');

  return `
    <div class="tab-panel" id="tab-stats">
      <div class="stats-row">
        <div class="stat-box">
          <p class="stat-num">${s.totals.content}</p>
          <p class="stat-label">İçerik</p>
        </div>
        <div class="stat-box">
          <p class="stat-num">${s.totals.notes}</p>
          <p class="stat-label">Not</p>
        </div>
        <div class="stat-box">
          <p class="stat-num">${s.totals.digests}</p>
          <p class="stat-label">Özet</p>
        </div>
      </div>

      <p style="font-size:11px;color:var(--text3);margin-bottom:8px">Bu hafta dinlenen süreler</p>
      ${bars}

      <div class="stats-highlight">
        <p class="stats-highlight-title">🔥 Bu hafta rekor kırdın!</p>
        <p class="stats-highlight-body">${s.highlight}</p>
      </div>
    </div>
  `;
}

/* ─── Panel Render & Sekme Mantığı ────────────── */
function renderPanel() {
  const content = document.getElementById('panelContent');
  content.innerHTML = buildNotesPanel() + buildDigestPanel() + buildStatsPanel();
  bindNoteActions();
}

function switchTab(tabName) {
  document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.panel-tab').forEach(t => t.classList.remove('active'));

  const panel = document.getElementById(`tab-${tabName}`);
  const btn   = document.querySelector(`.panel-tab[data-tab="${tabName}"]`);
  if (panel) panel.classList.add('active');
  if (btn)   btn.classList.add('active');
}

function bindNoteActions() {
  const saveBtn = document.getElementById('noteSaveBtn');
  if (!saveBtn) return;
  
  // Fonksiyonun başına 'async' ekledik çünkü API'den cevap bekleyeceğiz
  saveBtn.addEventListener('click', async () => { 
    const input = document.getElementById('noteInput');
    const text  = input.value.trim();
    if (!text) return;

// 1. Backend'e göndereceğimiz veriyi hazırlıyoruz
const noteData = {
    content: text,
    timestamp: window.getCurrentPlayerTime(), // Artık player'dan dinamik alıyoruz!
    source_type: "Podcast"
};

    try {
        // 2. Gerçek API Çağrısı: Python sunucumuza (FastAPI) veriyi gönderiyoruz
        const response = await fetch('http://127.0.0.1:8000/api/v1/notes', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(noteData)
        });

        const result = await response.json();

        // 3. Eğer backend "Başarıyla kaydettim" derse arayüzü güncelliyoruz
        if (response.ok) {
            console.log("Veritabanına kaydedildi:", result);

            const list = document.getElementById('notesList');
            const note = document.createElement('div');
            note.className = 'note-item highlight'; // Yeni eklendiğini belli eden bir CSS class'ı olabilir
            note.innerHTML = `
              <p class="note-time">Az önce · Şu an dinleniyor</p>
              <p class="note-text">${text}</p>
              <span class="note-source-ref">🎧 Podcast · 34:12</span>
            `;
            list.prepend(note); // Yeni notu listenin en başına ekle
            
            input.value = ''; // Başarılıysa metin kutusunu temizle
        } else {
            console.error("Backend hatası:", result);
            alert("Not kaydedilemedi. Konsolu kontrol et.");
        }
    } catch (error) {
        // Eğer Python terminali kapalıysa bu hata fırlatılır
        console.error("API'ye ulaşılamadı:", error);
        alert("Sunucuya bağlanılamadı. Python (FastAPI) terminalinin açık olduğundan emin ol.");
    }
  });
}

// İlk render
renderPanel();

// Sekme butonları
document.querySelectorAll('.panel-tab').forEach(btn => {
  btn.addEventListener('click', () => switchTab(btn.dataset.tab));
});
