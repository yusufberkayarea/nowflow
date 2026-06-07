/* =============================================
   GEÇİCİ MOCK (SAHTE) VERİLER
   Bu dosya arayüz (UI) geliştirme ve test süreçleri 
   için oluşturulmuştur. Python (FastAPI) sunucusu 
   ve veritabanı entegrasyonları tam olarak sağlandığında 
   bu dosya projeden kaldırılacaktır.
   ============================================= */

const MOCK_NOTES = [
  {
    id: 1,
    time: '34:12',
    source: '🎧 Podcast',
    sourceType: 'podcast',
    contentTitle: 'Microservices Mimarisi',
    text: 'Circuit breaker pattern — servis çöküşlerini cascade haline getirmemek için kritik. Hystrix veya Resilience4j kullanılabilir.',
    highlight: true,
    date: 'Bugün',
  },
  {
    id: 2,
    time: '22:05',
    source: null,
    contentTitle: 'Microservices Mimarisi',
    text: 'Servis sınırlarını belirlerken DDD (Domain Driven Design) yaklaşımı → bounded context kavramı ile başla.',
    highlight: false,
    date: 'Bugün',
  },
  {
    id: 3,
    time: null,
    source: '📄 Makale',
    sourceType: 'article',
    contentTitle: 'Baeldung Makalesi',
    text: 'Spring Cloud Gateway: RouteLocator bean ile programatik route tanımı, fluent API çok temiz görünüyor.',
    highlight: false,
    date: 'Dün',
  },
  {
    id: 4,
    time: null,
    source: '▶ Video',
    sourceType: 'video',
    contentTitle: 'TechWorld Video',
    text: 'Kafka vs RabbitMQ: Kalıcı mesaj saklama gerekiyorsa Kafka, basit kuyruk yeterliyse RabbitMQ daha uygun.',
    highlight: false,
    date: 'Dün',
  },
];

const MOCK_DIGEST = {
  current: {
    period: '7–14 Nisan 2026',
    noteCount: 12,
    contentCount: 4,
    summary: 'Bu hafta **mikroservis mimarisi** üzerine yoğunlaştın. Notlarına göre en kritik çıkarımın, servis izolasyonunun veritabanı düzeyinde de sağlanması gerektiği. Circuit breaker ve API Gateway pattern\'larını tekrar etmeni öneriyor.',
    topics: ['Microservices', 'Circuit Breaker', 'API Gateway', 'Kafka', 'DDD'],
  },
  history: [
    { period: '1–7 Nisan 2026',   summary: 'Spring Boot, REST API tasarımı, JWT auth',      noteCount: 8  },
    { period: '25–31 Mart 2026',  summary: 'PostgreSQL, vektör arama, Redis',                noteCount: 15 },
    { period: '18–24 Mart 2026',  summary: 'Docker, CI/CD, deployment stratejileri',         noteCount: 10 },
  ],
};

const MOCK_STATS = {
  totals: { content: 34, notes: 67, digests: 4 },
  weekly: [
    { day: 'Pzt', minutes: 48, color: 'var(--purple)', pct: 80 },
    { day: 'Sal', minutes: 33, color: 'var(--blue)',   pct: 55 },
    { day: 'Çar', minutes: 57, color: 'var(--accent)', pct: 95 },
    { day: 'Per', minutes: 24, color: 'var(--green)',  pct: 40 },
    { day: 'Cum', minutes: 39, color: 'var(--teal)',   pct: 65 },
  ],
  highlight: 'Bu hafta 201 dakika öğrenme — geçen haftadan %23 daha fazla.',
};

const MOCK_PLAYER = {
  title: 'Microservices Mimarisi',
  show: 'Lex Fridman Podcast',
  duration: '34:12',
  progress: 38, // yüzde
};
