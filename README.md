# NowFlow 🎯

> **TR** — Yapay zeka destekli kişisel öğrenme platformu. Bir konu gir, Gemini senin için en uygun başlıklarla podcast, video ve makale önerileri oluştursun; makale özetini platform içinde oku, podcast ve videoyu tek tıkla Spotify ve YouTube'da aç.
>
> **EN** — An AI-powered personal learning platform. Enter a topic, let Gemini generate the best-matching titles for podcasts, videos, and articles — read article summaries directly in the platform, and open podcasts on Spotify or videos on YouTube with one click.

---

## 📸 Proje Durumu / Project Status

> ⚠️ **MVP aşamasında / MVP stage** — Temel özellikler çalışıyor, geliştirme devam ediyor.

---

## 🇹🇷 Türkçe

### Nasıl Çalışır?

NowFlow, öğrenmek istediğin konuyu sana üç farklı içerik formatıyla sunar:

- **Makale** — Gemini, konu için en uygun başlığı oluşturur ve platform içinde bir özet + anahtar noktalar açar. Daha fazlası için Google aramasına yönlendirir.
- **Podcast** — Gemini, Spotify için optimize edilmiş bir arama terimi üretir. Karta tıkladığında Spotify doğrudan o arama terimiyle açılır.
- **Video** — Gemini, YouTube için optimize edilmiş bir arama terimi üretir. Karta tıkladığında YouTube doğrudan o arama terimiyle açılır.

Örnek: "Matematik tarihi" konusunu arattığında Gemini sana şunları üretir:
- 📄 Platform içinde açılan bir makale özeti
- 🎧 Spotify'da "history of mathematics podcast" araması
- ▶ YouTube'da "history of mathematics explained" araması

### Özellikler

- 🔍 **YZ ile Arama** — Google Gemini 3.5 Flash, girilen konuya göre her platform için optimize edilmiş başlıklar ve arama terimleri üretir
- 🎧 **Spotify Entegrasyonu** — Podcast kartları, Gemini'nin belirlediği arama terimiyle Spotify'ı açar
- ▶ **YouTube Entegrasyonu** — Video kartları, Gemini'nin belirlediği arama terimiyle YouTube'u açar
- 📄 **Platform İçi Makale Özeti** — Makale kartına tıklandığında Gemini tarafından üretilen özet ve anahtar noktalar modal içinde gösterilir; harici siteye gitmek zorunda kalmazsın
- 📝 **Not Defteri** — İçerikleri dinlerken veya okurken not al; notlar MySQL veritabanına kaydedilir, oynatıcıdan otomatik zaman damgası eklenir
- 🗑️ **Çöp Kutusu (Soft Delete)** — Silinen notlar 15 gün boyunca geri yüklenebilir
- 🎛️ **Filtreler** — Podcast / Video / Makale türüne göre filtrele

### ⭐ Yakında: Notlardan Kişisel İçerik Üretimi
> ⚠️ Bu özellik henüz geliştirme aşamasındadır.

> Platformun en büyük fark yaratan özelliği geliştirme aşamasında.
>
> Kullanıcının 5–7 gün içinde aldığı notlar Gemini tarafından analiz edilecek ve bu notlardan kişisel ilgi alanları çıkarılacak. Ardından bu notlar otomatik olarak yeni bir makale içeriğine dönüştürülecek — kullanıcı, kendi aldığı notlardan üretilmiş, kendine özel bir içeriği platform içinde okuyabilecek.
>
> Böylece NowFlow, yalnızca içerik öneren bir platform olmaktan çıkıp kullanıcının öğrenme geçmişini aktif bir bilgi üretim motoruna dönüştürecek.

### Teknoloji Yığını

| Katman | Teknoloji |
|---|---|
| Frontend | Vanilla JavaScript, CSS |
| Backend | Python, FastAPI |
| Yapay Zeka | Google Gemini 3.5 Flash |
| Veritabanı | MySQL |

### Kurulum

#### Gereksinimler

- Python 3.10+
- MySQL
- Google Gemini API anahtarı

#### 1. Depoyu klonla

```bash
git clone https://github.com/yusufberkayarea/nowflow.git
cd nowflow
```

#### 2. Python bağımlılıklarını yükle

```bash
pip install -r requirements.txt
```

#### 3. Veritabanını oluştur

MySQL'de `NowFlowDB` adında bir veritabanı oluştur ve aşağıdaki tabloyu çalıştır:

```sql
CREATE DATABASE NowFlowDB;
USE NowFlowDB;

CREATE TABLE notes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    content TEXT NOT NULL,
    timestamp VARCHAR(50),
    source_type VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL DEFAULT NULL
);
```

#### 4. Ortam değişkenlerini ayarla

`.env.example` dosyasını `.env` olarak kopyala ve kendi bilgilerinle doldur:

```bash
cp .env.example .env
```

`.env` dosyasının içi:

```
GEMINI_API_KEY=senin_gemini_api_anahtarin

DB_HOST=localhost
DB_USER=root
DB_PASSWORD=senin_mysql_sifren
DB_NAME=NowFlowDB
```

#### 5. Sunucuyu başlat

```bash
uvicorn main:app --reload
```

Backend `http://127.0.0.1:8000` adresinde çalışmaya başlar.

#### 6. Frontend'i aç

`index.html` dosyasını VS Code'da **Live Server** eklentisi ile aç.
Doğrudan dosya olarak açarsan (`file://`) API istekleri tarayıcı tarafından
engellenir ve platform çalışmaz.

### API Uç Noktaları

| Method | Endpoint | Açıklama |
|---|---|---|
| `GET` | `/api/v1/content/search?q={konu}` | Konuya göre başlık ve platform arama terimi üretir |
| `GET` | `/api/v1/content/summary?title=&query=` | Platform içi makale özeti ve anahtar noktalar üretir |
| `GET` | `/api/v1/notes` | Tüm aktif notları listeler |
| `POST` | `/api/v1/notes` | Yeni not oluşturur |
| `DELETE` | `/api/v1/notes/{id}` | Notu çöp kutusuna taşır (soft delete) |
| `GET` | `/api/v1/notes/trash` | Çöpteki notları listeler |
| `PUT` | `/api/v1/notes/{id}/restore` | Notu geri yükler |
| `DELETE` | `/api/v1/notes/{id}/hard` | Notu kalıcı olarak siler |

### Bilinen Sınırlamalar (MVP)

- Kullanıcı girişi ve kimlik doğrulama henüz yok
- Podcast ve video önerileri gerçek bağlantılar değil, platform arama yönlendirmesi
- Filtreler şu an yalnızca frontend tarafında çalışıyor
- Bu proje aktif geliştirme aşamasındadır; ücretsiz kullanım gözetilerek Google Gemini 3.5 Flash modeli tercih edilmiştir

---

## 🇬🇧 English

### How It Works

NowFlow presents the topic you want to learn in three different content formats:

- **Article** — Gemini generates the most fitting title and opens a summary + key points directly inside the platform. For deeper reading, it redirects to a Google search.
- **Podcast** — Gemini generates a Spotify-optimized search term. Clicking the card opens Spotify with that exact term.
- **Video** — Gemini generates a YouTube-optimized search term. Clicking the card opens YouTube with that exact term.

Example: Searching "history of mathematics" causes Gemini to generate:
- 📄 An article summary opened inside the platform
- 🎧 A Spotify search for "history of mathematics podcast"
- ▶ A YouTube search for "history of mathematics explained"

### Features

- 🔍 **AI Search** — Google Gemini 3.5 Flash generates platform-optimized titles and search terms for each content type
- 🎧 **Spotify Integration** — Podcast cards open Spotify with Gemini's optimized search query
- ▶ **YouTube Integration** — Video cards open YouTube with Gemini's optimized search query
- 📄 **In-Platform Article Summary** — Clicking an article card shows an AI-generated summary and key points in a modal — no need to leave the platform
- 📝 **Notes** — Take notes while listening or reading; notes are saved to MySQL with automatic player timestamps
- 🗑️ **Trash (Soft Delete)** — Deleted notes can be restored within 15 days
- 🎛️ **Filters** — Filter content by Podcast / Video / Article type

### ⭐ Coming Soon: Personal Content Generation from Notes

> The platform's biggest differentiating feature is currently in development.
>
> Notes collected over 5–7 days will be analyzed by Gemini to extract the user's personal interests and learning patterns. These notes will then be automatically transformed into a new article — one the user can read directly inside the platform, written from their own notes.
>
> This turns NowFlow from a content recommendation tool into an active knowledge generation engine powered by the user's own learning history.

### Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Vanilla JavaScript, CSS |
| Backend | Python, FastAPI |
| AI | Google Gemini 3.5 Flash |
| Database | MySQL |

### Setup

#### Prerequisites

- Python 3.10+
- MySQL
- Google Gemini API key

#### 1. Clone the repository

```bash
git clone https://github.com/yusufberkayarea/nowflow.git
cd nowflow
```

#### 2. Install Python dependencies

```bash
pip install -r requirements.txt
```

#### 3. Set up the database

Create a database named `NowFlowDB` in MySQL and run the following:

```sql
CREATE DATABASE NowFlowDB;
USE NowFlowDB;

CREATE TABLE notes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    content TEXT NOT NULL,
    timestamp VARCHAR(50),
    source_type VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL DEFAULT NULL
);
```

#### 4. Configure environment variables

Copy `.env.example` to `.env` and fill in your credentials:

```bash
cp .env.example .env
```

`.env` file contents:

```
GEMINI_API_KEY=your_gemini_api_key_here

DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password_here
DB_NAME=NowFlowDB
```

#### 5. Start the server

```bash
uvicorn main:app --reload
```

The backend will be available at `http://127.0.0.1:8000`.

#### 6. Open the frontend

Open `index.html` using the **Live Server** extension in VS Code.
Opening it directly as a file (`file://`) will cause the browser to block
all API requests and the platform will not function.

### API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/v1/content/search?q={topic}` | Generates titles and platform search queries for a topic |
| `GET` | `/api/v1/content/summary?title=&query=` | Generates in-platform article summary and key points |
| `GET` | `/api/v1/notes` | Lists all active notes |
| `POST` | `/api/v1/notes` | Creates a new note |
| `DELETE` | `/api/v1/notes/{id}` | Moves note to trash (soft delete) |
| `GET` | `/api/v1/notes/trash` | Lists trashed notes |
| `PUT` | `/api/v1/notes/{id}/restore` | Restores a note from trash |
| `DELETE` | `/api/v1/notes/{id}/hard` | Permanently deletes a note |

### Known Limitations (MVP)

- No user authentication system yet
- Podcast and video recommendations redirect to platform search results, not direct links
- Filters currently work on the frontend side only
- This project is under active development; Google Gemini 3.5 Flash is used to stay within the free tier

---

## 📁 Proje Yapısı / Project Structure

```
nowflow/
├── index.html
├── main.py
├── requirements.txt
├── .env.example
├── .gitignore
├── css/
│   ├── variables.css
│   ├── base.css
│   ├── layout.css
│   ├── components.css
│   └── animations.css
└── js/
    ├── utils.js
    ├── config.js
    ├── data.js
    ├── content.js
    ├── panel.js
    ├── player.js
    └── app.js
```

---

## 🛣️ Yol Haritası / Roadmap

- [ ] Kullanıcı girişi / User authentication
- [ ] Gerçek içerik bağlantıları / Real content links
- [ ] Backend filtre desteği / Backend-side filtering
- [ ] Deploy (Railway / Render)

### ⭐ Temel Fark Yaratan Özellik / Key Differentiator

- [ ] **Notlardan Kişisel İçerik Üretimi / Personal Content Generation from Notes**

  > 🇹🇷 Kullanıcının 5–7 gün içinde aldığı notlar Gemini tarafından analiz edilecek ve bu notlardan ilgi alanları çıkarılacak. Ardından notlar otomatik olarak yeni bir makale içeriğine dönüştürülecek — kullanıcı, kendi öğrenme geçmişinden üretilmiş, kendine özel bir içeriği platform içinde okuyabilecek.
  >
  > 🇬🇧 Notes collected over 5–7 days will be analyzed by Gemini to extract the user's interests. The notes will then be automatically transformed into a new article the user can read directly inside the platform — turning their own learning history into personalized content.

---

## 📄 Lisans / License

PolyForm Noncommercial 1.0.0
