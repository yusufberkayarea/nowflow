/* =============================================
   app.js — Ana Başlatıcı ve Navigasyon
   ============================================= */

// Veritabanından notları çeken fonksiyonumuz
async function loadAllNotes() {
    const container = document.getElementById('page-notes');
    if (!container) return;
    
    const contentArea = container.querySelector('.placeholder-content');
    
    try {
        // Python (FastAPI) sunucumuzdan notları istiyoruz
        const response = await fetch(`${AppConfig.API_BASE}/api/v1/notes`);
        const notes = await response.json();

        if (response.ok) {
            // Eğer veritabanında not varsa onları ekrana diz
            if (notes.length > 0) {
                contentArea.innerHTML = '<div class="notes-grid"></div>';
                const grid = contentArea.querySelector('.notes-grid');

                notes.forEach(note => {
                    const noteElement = document.createElement('div');
                    noteElement.className = 'note-card'; 
                    noteElement.innerHTML = `
                        <div class="note-header">
                            <span class="note-source">🎧 ${Security.escapeHTML(note.source_type)}</span>
                            <span class="note-date">${new Date(note.created_at).toLocaleDateString('tr-TR')}</span>
                        </div>
                        <p class="note-body">${Security.escapeHTML(note.content)}</p>
                        <div class="note-footer" style="display: flex; justify-content: space-between; align-items: center; margin-top: auto;">
                            <span class="note-timestamp">⏱ ${Security.escapeHTML(note.timestamp)}</span>
                            
                            <button class="card-trash-btn delete-btn" data-id="${Security.escapeHTML(String(note.id))}" title="Sil">
                                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                    <polyline points="3 6 5 6 21 6"></polyline>
                                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                    <line x1="10" y1="11" x2="10" y2="17"></line>
                                    <line x1="14" y1="11" x2="14" y2="17"></line>
                                </svg>
                            </button>
                        </div>
                    `;
                    grid.appendChild(noteElement);
                });

                // ✅ DÜZELTME: Silme listener'ı buraya taşındı (loadAllNotes içine)
                // Notlar render edildikten hemen sonra butonlara bağlanıyor
                grid.querySelectorAll('.delete-btn').forEach(button => {
                    button.addEventListener('click', async (e) => {
                        const btn = e.target.closest('.delete-btn');
                        const noteId = btn.getAttribute('data-id');
                        
                        if (!confirm("Bu notu çöp kutusuna taşımak istediğine emin misin?")) return;

                        try {
                            const delResponse = await fetch(`${AppConfig.API_BASE}/api/v1/notes/${noteId}`, { method: 'DELETE' });
                            if (delResponse.ok) loadAllNotes(); // Silince ekranı yenile
                        } catch (err) {
                            console.error("Silme hatası:", err);
                        }
                    });
                });

            } else {
                // Veritabanı boşsa varsayılan mesajı göster
                contentArea.innerHTML = '<p>📝 Henüz hiç not almadın. Sağ panelden bir şeyler yazarak başlayabilirsin!</p>';
            }
        }
    } catch (error) {
        console.error("Notlar yüklenirken hata:", error);
        contentArea.innerHTML = '<p style="color:red;">❌ Sunucuya ulaşılamadı. Python terminalinin açık olduğundan emin ol.</p>';
    }
}


document.addEventListener('DOMContentLoaded', () => {
    
    // Sol menüdeki tüm tıklanabilir bağlantıları seç
    const navItems = document.querySelectorAll('.sidebar .nav-item');
    const pages = document.querySelectorAll('.page-view');

    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault(); // Tıklanınca sayfanın yenilenmesini veya yukarı kaymasını engeller

            // 1. Tıklanan öğenin hangi sayfayı açmak istediğini öğren (örn: "podcasts")
            const targetPageId = item.getAttribute('data-page');
            
            // Eğer butonda data-page yoksa hiçbir şey yapma (şimdilik boş butonlar için)
            if (!targetPageId) return; 

            // ===== YENİ EKLENEN KISIM =====
            // Eğer "Notlarım" sayfasına tıklandıysa veritabanından güncel notları çek
            if (targetPageId === 'notes') {
                loadAllNotes();
            }
            // ==============================

            // 2. Sol menüdeki aktiflik (mavi renk) görselini güncelle
            navItems.forEach(nav => nav.classList.remove('active')); // Herkesten aktifliği al
            item.classList.add('active'); // Sadece tıklanana ver

            // 3. Orta alandaki sayfaları değiştir
            pages.forEach(page => {
                page.style.display = 'none'; // Tüm sayfaları gizle
                page.classList.remove('active');
            });

            // Sadece hedef sayfayı göster
            const targetElement = document.getElementById(`page-${targetPageId}`);
            if (targetElement) {
                targetElement.style.display = 'block';
                targetElement.classList.add('active');
            }
        });
    });

    // Sayfa ilk yüklendiğinde eğer "Notlarım" sekmesi zaten aktifse notları baştan çeksin
    const activeNav = document.querySelector('.sidebar .nav-item.active');
    if (activeNav && activeNav.getAttribute('data-page') === 'notes') {
        loadAllNotes();
    }

});


// ====== SAYFA GEÇİŞ MANTIĞI ======

// 1. Çöp Kutusu Sayfasına Git
document.getElementById('btn-trash-page')?.addEventListener('click', () => {
    // Tüm sayfaları gizle
    document.querySelectorAll('.page-view').forEach(p => p.style.display = 'none');
    // Çöp kutusu sayfasını göster
    const trashPage = document.getElementById('page-trash');
    trashPage.style.display = 'block';
    // Çöpteki verileri yükle
    loadTrashNotes();
});

// 2. Çöp Kutusundan Geri Dön
document.getElementById('btn-back-notes')?.addEventListener('click', () => {
    document.querySelectorAll('.page-view').forEach(p => p.style.display = 'none');
    document.getElementById('page-notes').style.display = 'block';
    loadAllNotes();
});

// ====== ÇÖP KUTUSU VERİLERİNİ YÜKLEME ======

async function loadTrashNotes() {
    const contentArea = document.getElementById('trash-notes-list');
    
    try {
        const response = await fetch(`${AppConfig.API_BASE}/api/v1/notes/trash`);
        const notes = await response.json();

        if (notes.length > 0) {
            contentArea.innerHTML = '<div class="notes-grid"></div>';
            const grid = contentArea.querySelector('.notes-grid');

            notes.forEach(note => {
                const noteElement = document.createElement('div');
                noteElement.className = 'note-card muted-card'; // Silinenler için soluk stil
                noteElement.innerHTML = `
                    <div class="note-header" style="display: flex; justify-content: space-between; align-items: center;">
                        <div>
                            <span style="color: #ff4c4c;">⚠️ Silindi</span>
                            <span style="margin-left: 8px; color: #888;">${new Date(note.deleted_at).toLocaleDateString('tr-TR')}</span>
                        </div>
                        
                        <div class="dropdown-container">
                            <button class="kebab-btn" data-action="toggle" data-note-id="${note.id}">⋮</button>
                            <div id="dropdown-${note.id}" class="dropdown-menu">
                                <div class="dropdown-item" data-action="restore" data-note-id="${note.id}">
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 14 4 9 9 4"></polyline><path d="M20 20v-7a4 4 0 0 0-4-4H4"></path></svg>
                                    Geri Yükle
                                </div>
                                <div class="dropdown-item danger" data-action="hard-delete" data-note-id="${note.id}">
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                                    Kalıcı Sil
                                </div>
                            </div>
                        </div>
                    </div>
                    <p class="note-body" style="color: #888;">${Security.escapeHTML(note.content)}</p>
                    <div class="note-footer">
                        <span>Zaman: ${Security.escapeHTML(note.timestamp)}</span>
                    </div>
                `;
                grid.appendChild(noteElement);
            });

grid.addEventListener('click', (e) => {
    const action  = e.target.closest('[data-action]')?.getAttribute('data-action');
    const noteId  = e.target.closest('[data-note-id]')?.getAttribute('data-note-id');
    if (!action) return;

    if (action === 'toggle') {
        e.stopPropagation();
        document.querySelectorAll('.dropdown-menu.show').forEach(menu => {
            if (menu.id !== `dropdown-${noteId}`) menu.classList.remove('show');
        });
        document.getElementById(`dropdown-${noteId}`)?.classList.toggle('show');
    }

    if (action === 'restore')     restoreNote(noteId);
    if (action === 'hard-delete') hardDeleteNote(noteId);
});

        } else {
            // YENİ: Çizgileri zorla yok et, SVG kullan
            contentArea.style.border = 'none';
            contentArea.style.boxShadow = 'none';
            
            contentArea.innerHTML = `
                <div style="text-align: center; padding: 60px 20px; background: transparent;">
                    <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#666" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" style="margin-bottom: 15px; opacity: 0.3;">
                        <polyline points="3 6 5 6 21 6"></polyline>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                        <line x1="10" y1="11" x2="10" y2="17"></line>
                        <line x1="14" y1="11" x2="14" y2="17"></line>
                    </svg>
                    <p style="font-size: 1rem; color: #666; margin: 0; font-weight: 500;">Çöp kutusu şu an boş.</p>
                </div>
            `;
        }
    } catch (error) {
        console.error("Çöp kutusu yüklenirken hata:", error);
    }
}


// Notu Geri Yükleme Fonksiyonu
window.restoreNote = async function(noteId) {
    try {
        const response = await fetch(`${AppConfig.API_BASE}/api/v1/notes/${noteId}/restore`, { method: 'PUT' });
        if (response.ok) {
            loadTrashNotes(); // Çöp kutusunu yenile
        }
    } catch (error) {
        console.error("Geri yükleme hatası:", error);
    }
}

// Notu Kalıcı Olarak Silme Fonksiyonu
window.hardDeleteNote = async function(noteId) {
    if (!confirm("Bu not kalıcı olarak silinecek ve geri alınamaz. Emin misin?")) return;

    try {
        const response = await fetch(`${AppConfig.API_BASE}/api/v1/notes/${noteId}/hard`, { method: 'DELETE' });
        if (response.ok) {
            loadTrashNotes(); // Çöp kutusunu yenile
        }
    } catch (error) {
        console.error("Kalıcı silme hatası:", error);
    }
}

document.addEventListener('click', (e) => {
    if (!e.target.closest('.dropdown-container')) {
        document.querySelectorAll('.dropdown-menu.show').forEach(menu => {
            menu.classList.remove('show');
        });
    }
});