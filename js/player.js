/* =============================================
   player.js — Now Playing Bar Mantığı
   Gerçek projede HTML5 Audio API ile entegre edilir.
   ============================================= */

const PlayerState = {
  isPlaying: false,
  progress: MOCK_PLAYER.progress, // başlangıç yüzdesi
  intervalId: null,
};

const btnPlay     = document.getElementById('btnPlay');
const progressFill = document.getElementById('progressFill');
const progressBar  = document.querySelector('.np-progress');

/** İlk render */
function initPlayer() {
  progressFill.style.width = PlayerState.progress + '%';
}

/** Oynat / Duraklat */
function togglePlay() {
  PlayerState.isPlaying = !PlayerState.isPlaying;

  if (PlayerState.isPlaying) {
    btnPlay.textContent = '⏸';
    // Mock ilerleme — gerçekte Audio.currentTime dinlenir
    PlayerState.intervalId = setInterval(() => {
      if (PlayerState.progress >= 100) {
        clearInterval(PlayerState.intervalId);
        PlayerState.isPlaying = false;
        btnPlay.textContent = '▶';
        return;
      }
      PlayerState.progress += 0.1;
      progressFill.style.width = PlayerState.progress + '%';
    }, 500);
  } else {
    btnPlay.textContent = '▶';
    clearInterval(PlayerState.intervalId);
  }
}

/** İlerleme çubuğuna tıklayarak konuma atla */
function seekTo(e) {
  const rect = progressBar.getBoundingClientRect();
  const pct  = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
  PlayerState.progress = pct;
  progressFill.style.width = pct + '%';
}

// Olaylar
btnPlay.addEventListener('click', togglePlay);
progressBar.addEventListener('click', seekTo);

document.getElementById('btnPrev').addEventListener('click', () => {
  PlayerState.progress = 0;
  progressFill.style.width = '0%';
  if (PlayerState.isPlaying) { clearInterval(PlayerState.intervalId); togglePlay(); }
});

document.getElementById('btnNext').addEventListener('click', () => {
  PlayerState.progress = 0;
  progressFill.style.width = '0%';
  if (PlayerState.isPlaying) { clearInterval(PlayerState.intervalId); togglePlay(); }
});

initPlayer();


// ====== YENİ EKLENEN KISIM ======
// Bu fonksiyon ilerleme yüzdesini alıp sahte bir zaman damgasına (Örn: 14:05) çevirir
window.getCurrentPlayerTime = function() {
    // Sahte bir podcast süresi belirliyoruz (örneğin 60 dakika = 3600 saniye)
    const totalSeconds = 3600; 
    
    // Yüzdelik ilerlemeye göre şu anki saniyeyi hesaplıyoruz
    const currentSeconds = (PlayerState.progress / 100) * totalSeconds;

    const minutes = Math.floor(currentSeconds / 60);
    const seconds = Math.floor(currentSeconds % 60);

    // Rakamlar tek haneliyse başına sıfır ekliyoruz (5:9 yerine 05:09 görünmesi için)
    const formatliDakika = minutes.toString().padStart(2, '0');
    const formatliSaniye = seconds.toString().padStart(2, '0');

    return `${formatliDakika}:${formatliSaniye}`;
};