import os
from dotenv import load_dotenv

import json
import google.generativeai as genai
import mysql.connector
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

load_dotenv()

# ==========================================
# 1. YAPAY ZEKA VE VERİTABANI YAPILANDIRMASI
# ==========================================
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
genai.configure(api_key=GEMINI_API_KEY)
model = genai.GenerativeModel('gemini-2.5-flash')

# Veritabanı bağlantısını sağlayan yardımcı fonksiyon
def get_db_connection():
    try:
        connection = mysql.connector.connect(
            host=os.getenv("DB_HOST", "localhost"),
            user=os.getenv("DB_USER", "root"),
            password=os.getenv("DB_PASSWORD"),
            database=os.getenv("DB_NAME", "NowFlowDB")
        )
        return connection
    except mysql.connector.Error as err:
        raise HTTPException(status_code=500, detail=f"MySQL Hata Kodu: {err}")

app = FastAPI(title="NowFlow API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ==========================================
# 2. VERİ MODELLERİ (PYDANTIC)
# ==========================================
# Frontend'den gelecek not verisinin formatını belirliyoruz
class NoteCreate(BaseModel):
    content: str
    timestamp: str
    source_type: str

# ==========================================
# 3. API UÇ NOKTALARI (ENDPOINTS)
# ==========================================

# ====== GÜNCELLENDİ: Yapay Zeka Arama Endpoint'i ======
# Önceki hali: Gemini kurgusal başlıklar üretiyordu
# Yeni hali:   Gemini hem güzel bir başlık hem de YouTube/Spotify için
#              optimize edilmiş arama sorgusu üretiyor
@app.get("/api/v1/content/search")
async def search_content(q: str = ""):
    prompt = f"""
    Sen NowFlow adında bir eğitim platformunun içerik küratörüsün.
    Kullanıcı şu konuyu öğrenmek istiyor: '{q}'

    Görevin iki aşamalı:

    AŞAMA 1 — Kullanıcıya gösterilecek Türkçe başlık yaz.
    AŞAMA 2 — Her içerik tipi için platform arama optimizasyonu yap:
      - Podcast (Spotify): Kullanıcının amacını en iyi karşılayan podcast'i Spotify'da bulmak
        için hangi arama terimini kullanırsın? Genellikle İngilizce kısa ve öz terimler daha iyi sonuç verir.
      - Video (YouTube): Bu konuyu en iyi anlatan videoyu YouTube'da bulmak için hangi arama
        terimini yazarsın? Açıklayıcı ve yaygın kullanılan terimler seç.
      - Makale: Bu konuyu en iyi özetleyen arama terimi ne olur?

    LÜTFEN SADECE AŞAĞIDAKİ JSON FORMATINDA CEVAP VER. BAŞKA HİÇBİR AÇIKLAMA VEYA GİRİŞ CÜMLESİ YAZMA:
    {{
        "items": [
            {{
                "id": 1,
                "title": "Kullanıcıya Gösterilecek Türkçe Başlık",
                "type": "podcast",
                "duration": "~30-45 dk",
                "search_query": "spotify icin optimize edilmis arama terimi"
            }},
            {{
                "id": 2,
                "title": "Kullanıcıya Gösterilecek Türkçe Başlık",
                "type": "article",
                "duration": "~10 dk okuma",
                "search_query": "makale icin optimize edilmis arama terimi"
            }},
            {{
                "id": 3,
                "title": "Kullanıcıya Gösterilecek Türkçe Başlık",
                "type": "video",
                "duration": "~10-20 dk",
                "search_query": "youtube icin optimize edilmis arama terimi"
            }}
        ]
    }}
    """
    
    try:
        response = model.generate_content(prompt)
        clean_text = response.text.replace("```json", "").replace("```", "").strip()
        ai_data = json.loads(clean_text)
        return ai_data
        
    except Exception as e:
        return {
            "items": [
                {"id": 0, "title": f"Hata oluştu: {str(e)}", "type": "article", "duration": "0", "search_query": ""}
            ]
        }


# ====== YENİ: Makale Özet Endpoint'i ======
# Frontend'deki makale modalı buradan özet ve anahtar noktaları çekiyor
@app.get("/api/v1/content/summary")
async def get_content_summary(title: str = "", query: str = ""):
    prompt = f"""
    Sen NowFlow adında bir eğitim platformunun içerik küratörüsün.
    Konu başlığı: '{title}'
    Arama terimi: '{query}'

    Bu konu hakkında kullanıcıya yardımcı olacak kısa bir özet ve
    öğrenme odaklı 4-5 anahtar nokta hazırla.

    LÜTFEN SADECE AŞAĞIDAKİ JSON FORMATINDA CEVAP VER. BAŞKA HİÇBİR AÇIKLAMA YAZMA:
    {{
        "summary": "Konuyu 2-3 cümleyle açıklayan Türkçe özet buraya gelecek.",
        "key_points": [
            "Öğrenilecek anahtar nokta 1",
            "Öğrenilecek anahtar nokta 2",
            "Öğrenilecek anahtar nokta 3",
            "Öğrenilecek anahtar nokta 4"
        ]
    }}
    """

    try:
        response = model.generate_content(prompt)
        clean_text = response.text.replace("```json", "").replace("```", "").strip()
        summary_data = json.loads(clean_text)
        return summary_data

    except Exception as e:
        return {
            "summary": f"Özet oluşturulurken bir hata oluştu: {str(e)}",
            "key_points": []
        }


# Not Kaydetme Endpoint'i
@app.post("/api/v1/notes")
async def create_note(note: NoteCreate):
    db = get_db_connection()
    if not db:
        raise HTTPException(status_code=500, detail="Veritabanına bağlanılamadı.")
    
    try:
        cursor = db.cursor()
        # SQL Injection'a karşı korumalı parametrik sorgu
        sql_query = "INSERT INTO notes (content, timestamp, source_type) VALUES (%s, %s, %s)"
        values = (note.content, note.timestamp, note.source_type)
        
        cursor.execute(sql_query, values)
        db.commit() # Değişiklikleri veritabanına kalıcı olarak kaydet
        
        new_note_id = cursor.lastrowid # Yeni eklenen notun ID'sini al
        
        return {
            "status": "success", 
            "message": "Not başarıyla kaydedildi.", 
            "note_id": new_note_id
        }
        
    except mysql.connector.Error as err:
        raise HTTPException(status_code=500, detail=f"Not kaydedilirken hata oluştu: {err}")
        
    finally:
        # İşlem bitince veritabanını yormamak için bağlantıyı kapatıyoruz
        if 'cursor' in locals():
            cursor.close()
        if db.is_connected():
            db.close()


@app.get("/api/v1/notes")
async def get_all_notes():
    db = get_db_connection()
    if not db:
        raise HTTPException(status_code=500, detail="Veritabanına bağlanılamadı.")
    
    try:
        # dictionary=True parametresi, verileri liste değil JSON (key-value) olarak almamızı sağlar
        cursor = db.cursor(dictionary=True)
        # Notları en yeni en üstte olacak şekilde (DESC) çekiyoruz
        cursor.execute("SELECT * FROM notes WHERE deleted_at IS NULL ORDER BY created_at DESC")
        notes = cursor.fetchall()
        return notes
        
    except mysql.connector.Error as err:
        raise HTTPException(status_code=500, detail=f"Notlar getirilirken hata oluştu: {err}")
        
    finally:
        if 'cursor' in locals():
            cursor.close()
        if db.is_connected():
            db.close()     


# ====== YENİ: Notu Çöp Kutusuna Taşıma (Soft Delete) ======
@app.delete("/api/v1/notes/{note_id}")
async def soft_delete_note(note_id: int):
    db = get_db_connection()
    if not db:
        raise HTTPException(status_code=500, detail="Veritabanına bağlanılamadı.")
    
    try:
        cursor = db.cursor()
        # DİKKAT: Veriyi silmiyoruz, sadece deleted_at sütununa güncel tarihi basıyoruz
        cursor.execute("UPDATE notes SET deleted_at = CURRENT_TIMESTAMP WHERE id = %s", (note_id,))
        db.commit() # Değişikliği veritabanına kaydet
        
        if cursor.rowcount == 0:
            raise HTTPException(status_code=404, detail="Silinecek not bulunamadı.")
            
        return {"status": "success", "message": "Not başarıyla çöp kutusuna taşındı."}
        
    except mysql.connector.Error as err:
        raise HTTPException(status_code=500, detail=f"Silme işlemi başarısız: {err}")
        
    finally:
        if 'cursor' in locals():
            cursor.close()
        if db.is_connected():
            db.close()


# ====== YENİ: Çöpteki Notları Getiren Kapı ======
@app.get("/api/v1/notes/trash")
async def get_trash_notes():
    db = get_db_connection()
    if not db:
        raise HTTPException(status_code=500, detail="Veritabanına bağlanılamadı.")
    
    try:
        # dictionary=True diyerek verileri JSON (anahtar-değer) formatında alıyoruz
        cursor = db.cursor(dictionary=True)
        
        # DİKKAT: Sadece deleted_at kısmı DOLU olanları (yani silinmişleri) getiriyoruz
        cursor.execute("SELECT * FROM notes WHERE deleted_at IS NOT NULL ORDER BY deleted_at DESC")
        notes = cursor.fetchall()
        return notes
        
    except mysql.connector.Error as err:
        raise HTTPException(status_code=500, detail=f"Çöp kutusu getirilirken hata: {err}")
        
    finally:
        if 'cursor' in locals():
            cursor.close()
        if db.is_connected():
            db.close()

# YENİ 1: Notu Geri Yükleme (Soft Delete İptali)
@app.put("/api/v1/notes/{note_id}/restore")
async def restore_note(note_id: int):
    db = get_db_connection()
    try:
        cursor = db.cursor()
        # deleted_at sütununu tekrar NULL yaparak notu hayata döndürüyoruz
        cursor.execute("UPDATE notes SET deleted_at = NULL WHERE id = %s", (note_id,))
        db.commit()
        return {"status": "success", "message": "Not geri yüklendi"}
    finally:
        if db.is_connected():
            db.close()

# YENİ 2: Notu Kalıcı Olarak Silme (Hard Delete)
@app.delete("/api/v1/notes/{note_id}/hard")
async def hard_delete_note(note_id: int):
    db = get_db_connection()
    try:
        cursor = db.cursor()
        # Bu sefer UPDATE değil, veritabanından acımasızca siliyoruz
        cursor.execute("DELETE FROM notes WHERE id = %s", (note_id,))
        db.commit()
        return {"status": "success", "message": "Not kalıcı olarak silindi"}
    finally:
        if db.is_connected():
            db.close()
