/* =============================================
   content.js — İçerik Kartları
   MOCK_CONTENT verisini DOM'a render eder.
   Gerçek projede fetchContent() API çağrısı yapar.
   ============================================= */

const FORMAT_LABELS = {
  podcast: '🎧 Podcast',
  article: '📄 Makale',
  video:   '▶ Video',
};

/**
 * Tek bir içerik kartı HTML'i üretir.
 * @param {Object} item - MOCK_CONTENT içindeki bir nesne
 * @param {number} index - Animasyon gecikme sırası
 */
function buildContentCard(item, index) {
  const tags = item.tags.map(t => `<span class="card-tag">${t}</span>`).join('');
  const stars = '★'.repeat(Math.round(item.score / 20)) + '☆'.repeat(5 - Math.round(item.score / 20));
  const bestBadge = item.best ? `<span class="card-source best">En uygun</span><span class="card-dot">·</span>` : '';

  // ====== YENİ: Kart formatına göre küçük ipucu simgesi ======
  // Kullanıcı karta tıkladığında ne olacağını anlasın diye
  const actionHintMap = {
    video:   '↗ YouTube\'da Aç',
    podcast: '↗ Spotify\'da Aç',
    article: '📖 Özet Göster',
  };
  const actionHint = actionHintMap[item.format] || '';

  // search_query'yi data attribute olarak karta gömüyoruz
  // Tıklanınca URL'yi oradan okuyacağız
  return `
    <div class="content-card ${item.format}"
         data-id="${item.id}"
         data-index="${index}"
         data-format="${item.format}"
         data-search-query="${encodeURIComponent(item.search_query || item.title)}"
         data-title="${item.title.replace(/"/g, '&quot;')}"
         role="article"
         tabindex="0">
      <div class="card-top">
        <h3 class="card-title">${item.title}</h3>
        <span class="format-badge ${item.format}">${FORMAT_LABELS[item.format]}</span>
      </div>
      <div class="card-meta">
        <span class="card-source">${item.source}</span>
        <span class="card-dot">·</span>
        <span class="card-duration">${item.duration}</span>
        ${bestBadge ? `<span class="card-dot">·</span>${bestBadge}` : ''}
      </div>
      <p class="card-desc">${item.description}</p>
      <div class="card-footer">
        <div class="card-tags">${tags}</div>
        <div class="card-action-hint">${actionHint}</div>
      </div>
    </div>
  `;
}

/**
 * Tüm kartları #contentList içine render eder.
 * @param {Array} items - Filtrelenmiş içerik listesi
 */
function renderContentList(items) {
  const list = document.getElementById('contentList');
  const count = document.getElementById('resultCount');

  list.innerHTML = items.map((item, i) => buildContentCard(item, i)).join('');
  count.textContent = items.length;

  // İlk kartı aktif yap
  const firstCard = list.querySelector('.content-card');
  if (firstCard) firstCard.classList.add('active');

  // Tıklama olayları
  list.querySelectorAll('.content-card').forEach(card => {
    card.addEventListener('click', () => {
      list.querySelectorAll('.content-card').forEach(c => c.classList.remove('active'));
      card.classList.add('active');

      // ====== YENİ: KART TIKLANINCA İÇERİĞİ AÇ ======
      const format      = card.getAttribute('data-format');
      const searchQuery = decodeURIComponent(card.getAttribute('data-search-query'));
      const title       = card.getAttribute('data-title');

      if (format === 'video') {
        // Video → Gemini'nin optimize ettiği sorgu ile YouTube'u aç
        const youtubeUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(searchQuery)}`;
        window.open(youtubeUrl, '_blank');

      } else if (format === 'podcast') {
        // Podcast → Gemini'nin optimize ettiği sorgu ile Spotify'ı aç
        const spotifyUrl = `https://open.spotify.com/search/${encodeURIComponent(searchQuery)}`;
        window.open(spotifyUrl, '_blank');

      } else if (format === 'article') {
        // Makale → AI özet modalını göster
        openArticleModal(title, searchQuery);
      }
      // ================================================
    });

    // Klavye erişilebilirliği
    card.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') card.click();
    });
  });
}

/**
 * Filtre çiplerine göre içerikleri filtreler.
 */
function filterContent(filterKey) {
  const filterMap = {
    all:     () => true,
    podcast: item => item.format === 'podcast',
    article: item => item.format === 'article',
    video:   item => item.format === 'video',
    short:   item => parseInt(item.duration) <= 15,
    turkish: item => item.language === 'tr',
    top:     item => item.score >= 90,
  };
  const fn = filterMap[filterKey] || filterMap.all;
  return MOCK_CONTENT.filter(fn);
}

/* =============================================
   MAKALE ÖZET MODALI
   Makale kartına tıklanınca AI'dan özet çekip
   kullanıcıya şık bir modal ile gösteriyoruz.
   ============================================= */

// Modal DOM'da yoksa oluştur, varsa tekrar oluşturma
function createModalIfNotExists() {
  if (document.getElementById('article-modal')) return;

  const modal = document.createElement('div');
  modal.id = 'article-modal';
  modal.className = 'modal-overlay';
  modal.innerHTML = `
    <div class="modal-box">
      <button class="modal-close-btn" id="modal-close-btn">✕</button>
      <div class="modal-header">
        <span class="modal-format-badge">📄 Makale Özeti</span>
        <h2 class="modal-title" id="modal-title">Yükleniyor...</h2>
      </div>
      <div class="modal-body" id="modal-body">
        <div class="modal-loading">
          <div class="modal-spinner"></div>
          <p>YZ özeti hazırlanıyor...</p>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(modal);

  // Kapatma butonu
  document.getElementById('modal-close-btn').addEventListener('click', closeArticleModal);

  // Modal arka planına tıklanınca kapat (modal-box dışı)
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeArticleModal();
  });
}

// Modalı aç ve Python API'den özet iste
async function openArticleModal(title, searchQuery) {
  createModalIfNotExists();

  const modal      = document.getElementById('article-modal');
  const modalTitle = document.getElementById('modal-title');
  const modalBody  = document.getElementById('modal-body');

  // Önce modalı göster ve yükleniyor animasyonunu başlat
  modal.classList.add('active');
  modalTitle.textContent = title;
  modalBody.innerHTML = `
    <div class="modal-loading">
      <div class="modal-spinner"></div>
      <p>YZ özeti hazırlanıyor...</p>
    </div>
  `;

  try {
    // Python API'mizden bu makalenin özetini istiyoruz
    const response = await fetch(
      `http://127.0.0.1:8000/api/v1/content/summary?title=${encodeURIComponent(title)}&query=${encodeURIComponent(searchQuery)}`
    );
    const data = await response.json();

    // Gelen özeti ve anahtar noktaları modala yaz
    modalBody.innerHTML = `
      <div class="modal-summary">
        <p class="modal-summary-text">${data.summary}</p>
        <div class="modal-key-points">
          <p class="modal-key-points-title">🎯 Öne Çıkan Noktalar</p>
          <ul>
            ${data.key_points.map(point => `<li>${point}</li>`).join('')}
          </ul>
        </div>
        <div class="modal-footer-actions">
          <a class="modal-search-link"
             href="https://www.google.com/search?q=${encodeURIComponent(searchQuery)}"
             target="_blank">
            🔍 Google'da Ara
          </a>
        </div>
      </div>
    `;
  } catch (error) {
    console.error("Makale özeti alınamadı:", error);
    modalBody.innerHTML = `<p style="color:red;">❌ Özet yüklenemedi. Python terminalinin açık olduğundan emin ol.</p>`;
  }
}

// Modalı kapat
function closeArticleModal() {
  const modal = document.getElementById('article-modal');
  if (modal) modal.classList.remove('active');
}

// ESC tuşu ile modalı kapatma
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeArticleModal();
});

/* =============================================
   API ENTEGRASYONU (GERÇEK VERİ BAĞLANTISI)
   ============================================= */

// 1. Arka Yüzden (Python) Veri Çekme Fonksiyonu
async function fetchContent(query) {
  try {
    // Kendi yazdığımız Python sunucusuna istek atıyoruz
    const response = await fetch(`http://127.0.0.1:8000/api/v1/content/search?q=${encodeURIComponent(query)}`);
    const data = await response.json();

    // Python API'miz şimdilik çok temel veri gönderiyor (id, title, type, duration).
    // Arayüzümüzün çökmemesi ve boşluk (undefined) göstermemesi için 
    // gelen veriyi frontend'in beklediği yapıya uyduruyoruz (mapliyoruz).
    const formattedItems = data.items.map(item => ({
      id: item.id,
      title: item.title,
      format: item.type,               // Backend'de "type" dedik, frontend "format" bekliyor
      duration: item.duration,
      search_query: item.search_query, // YENİ: Gemini'nin platformdaki sorgu için ürettiği optimize arama terimi
      source: "NowFlow AI",
      description: "Bu içerik Python arka yüzünden başarıyla çekildi!",
      tags: ["Python", "FastAPI", query],
      score: 95,
      best: true
    }));

    // Gelen ve düzenlenen veriyi ekrana yazdır
    renderContentList(formattedItems);

  } catch (error) {
    console.error("API'den veri çekilirken hata oluştu:", error);
    document.getElementById('contentList').innerHTML = `<p style="color:red; padding: 20px;">Sunucuya bağlanılamadı. Python terminalinin açık olduğundan emin ol.</p>`;
  }
}

// 2. Sayfa ilk açıldığında boş bir arama yap
fetchContent("Yapay Zeka");

// 3. Filtre butonları (Şimdilik API'den gelen son veriler üzerinde çalışır)
document.querySelectorAll('.filter-chip').forEach(chip => {
  chip.addEventListener('click', () => {
    document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
    chip.classList.add('active');
    
    // Gerçek bir senaryoda filtreyi de backend'e göndeririz, 
    // şimdilik basit tutmak için sayfada olanları filtreliyoruz.
    // renderContentList(filterContent(chip.dataset.filter)); 
  });
});

// 4. Arama Butonu Tıklanma Olayı
document.getElementById('searchBtn').addEventListener('click', async () => {
  const btn = document.getElementById('searchBtn');
  const searchInput = document.getElementById('searchInput');
  const query = searchInput.value; // Kullanıcının kutuya yazdığı kelimeyi al

  if (!query) return; // Kutu boşsa arama yapma

  // Butonu "Aranıyor..." durumuna getir
  btn.classList.add('loading');
  btn.textContent = 'Aranıyor';

  // Gerçek API fonksiyonumuzu çağır ve bitmesini bekle
  await fetchContent(query);

  // İşlem bitince butonu eski haline getir
  btn.classList.remove('loading');
  btn.textContent = 'YZ ile Ara';
});
