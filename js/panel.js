/* =============================================
   panel.js — Sağ Panel Sekmeleri
   Notlar / Özet / İstatistik tab'larını render eder.
   ============================================= */

/* =============================================
   GÜVENLİK KATMANI — XSS & Input Koruması
   Tüm kullanıcı verileri ekrana basılmadan önce
   bu fonksiyonlardan geçirilir.
   ============================================= */


// Not içeriğini uzunluk ve içerik açısından doğrular
function validateNoteInput(text) {
  if (!text || text.trim().length === 0) {
    return { valid: false, reason: 'Not içeriği boş olamaz.' };
  }
  if (text.length > 400) {
    return { valid: false, reason: 'Not en fazla 400 karakter olabilir.' };
  }
  return { valid: true };
}

/* ─── Notlar Sekmesi ─────────────────────────── */
function buildNotesPanel() {
  const items = MOCK_NOTES.map(note => {
    const time = note.time
      ? `${Security.escapeHTML(note.time)} · ${Security.escapeHTML(note.contentTitle)}`
      : `${Security.escapeHTML(note.date)} · ${Security.escapeHTML(note.contentTitle)}`;
    const sourceRef = note.source
      ? `<span class="note-source-ref">${Security.escapeHTML(note.source)}</span>`
      : '';
    return `
      <div class="note-item ${note.highlight ? 'highlight' : ''}">
        <p class="note-time">${time}</p>
        <p class="note-text">${Security.escapeHTML(note.text)}</p>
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
          maxlength="400"
          placeholder="Not al... (ör: API Gateway'de circuit breaker pattern kritik — 34:12'de bahsediliyor)"
        ></textarea>
        <div class="note-input-footer">
          <span class="note-hint" id="noteTimestamp">Otomatik zaman damgası: 34:12</span>
          <button class="note-save-btn" id="noteSaveBtn">Kaydet</button>
        </div>
      </div>

      <div class="notes-header">
        <span>Bugünkü notlar - Demo (${MOCK_NOTES.length})</span>
        <a href="#">Tümü →</a>
      </div>

      <div id="notesList">${items}</div>
    </div>
  `;
}

/* ─── Özet Sekmesi ───────────────────────────── */
function buildDigestPanel() {
  const d = MOCK_DIGEST.current;
  const topics = d.topics.map(t => `<span class="digest-topic">${Security.escapeHTML(t)}</span>`).join('');
  const history = MOCK_DIGEST.history.map(h => `
    <div class="digest-history-item">
      <p class="digest-history-title">${Security.escapeHTML(h.period)}</p>
      <p class="digest-history-sub">${Security.escapeHTML(h.summary)} · ${Security.escapeHTML(String(h.noteCount))} not</p>
    </div>
  `).join('');

  return `
    <div class="tab-panel" id="tab-digest">
      <div class="digest-card">
        <div class="digest-header">
          <div class="digest-icon">✨</div>
          <div>
            <p class="digest-title">Haftalık Öğrenme Özeti</p>
            <p class="digest-subtitle">${Security.escapeHTML(d.period)} · ${Security.escapeHTML(String(d.noteCount))} not · ${Security.escapeHTML(String(d.contentCount))} içerik</p>
          </div>
        </div>
        <p class="digest-body">${Security.escapeHTML(d.summary).replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')}</p>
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
      <span class="bar-day">${Security.escapeHTML(d.day)}</span>
      <div class="bar-track">
        <div class="bar-fill" style="width:${Security.escapeHTML(String(d.pct))}%;background:${Security.escapeHTML(d.color)}"></div>
      </div>
      <span class="bar-label">${Security.escapeHTML(String(d.minutes))} dk</span>
    </div>
  `).join('');

  return `
    <div class="tab-panel" id="tab-stats">
      <div class="stats-row">
        <div class="stat-box">
          <p class="stat-num">${Security.escapeHTML(String(s.totals.content))}</p>
          <p class="stat-label">İçerik</p>
        </div>
        <div class="stat-box">
          <p class="stat-num">${Security.escapeHTML(String(s.totals.notes))}</p>
          <p class="stat-label">Not</p>
        </div>
        <div class="stat-box">
          <p class="stat-num">${Security.escapeHTML(String(s.totals.digests))}</p>
          <p class="stat-label">Özet</p>
        </div>
      </div>

      <p style="font-size:11px;color:var(--text3);margin-bottom:8px">Bu hafta dinlenen süreler</p>
      ${bars}

      <div class="stats-highlight">
        <p class="stats-highlight-title">🔥 Bu hafta rekor kırdın!</p>
        <p class="stats-highlight-body">${Security.escapeHTML(s.highlight)}</p>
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

  saveBtn.addEventListener('click', async () => {
    const input = document.getElementById('noteInput');
    const text  = input.value.trim();

    // Kullanıcı girdisini doğrula
    const validation = validateNoteInput(text);
    if (!validation.valid) {
      alert(validation.reason);
      return;
    }

    // Backend'e göndereceğimiz veriyi hazırlıyoruz
    const noteData = {
      content: text,
      timestamp: window.getCurrentPlayerTime(),
      source_type: "podcast"
    };

    try {
      // Gerçek API Çağrısı: Python sunucumuza (FastAPI) veriyi gönderiyoruz
      const response = await fetch(`${AppConfig.API_BASE}/api/v1/notes`, {
          method: 'POST',
          headers: {
              'Content-Type': 'application/json',
               // 'Authorization': `Bearer ${token}` 
          },
          body: JSON.stringify(noteData)
      });
      
      const result = await response.json();

      // Eğer backend başarılı derse arayüzü güncelliyoruz
      if (response.ok) {
        console.log("Veritabanına kaydedildi:", result);

        const list = document.getElementById('notesList');
        const note = document.createElement('div');
        note.className = 'note-item highlight';

        // Yeni not eklenirken de Security.escapeHTML kullanıyoruz
        note.innerHTML = `
          <p class="note-time">Az önce · Şu an dinleniyor</p>
          <p class="note-text">${Security.escapeHTML(text)}</p>
          <span class="note-source-ref">🎧 Podcast · 34:12</span>
        `;
        list.prepend(note);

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