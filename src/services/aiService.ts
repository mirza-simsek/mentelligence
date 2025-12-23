import { AIReport } from '../types'

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY
// Gemini API için doğru endpoint - gemini-2.5-flash görsel ve PDF analizi destekler (hızlı ve ücretsiz)
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent'

/**
 * Dosyayı (görsel veya PDF) base64 formatına dönüştürür (Gemini için)
 */
const convertImageToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const result = reader.result as string
      // data:image/jpeg;base64,... formatından sadece base64 kısmını al
      const base64 = result.split(',')[1]
      resolve(base64)
    }
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

/**
 * Google Gemini Vision API kullanarak görsel veya PDF dosyasını analiz eder
 */
export const analyzeImage = async (imageFile: File): Promise<AIReport> => {
  if (!GEMINI_API_KEY) {
    throw new Error('Gemini API anahtarı bulunamadı. Lütfen VITE_GEMINI_API_KEY environment variable\'ını ayarlayın.')
  }

  try {
    // Dosyayı (görsel veya PDF) base64 formatına dönüştür
    const base64Image = await convertImageToBase64(imageFile)
    
    // MIME type'ı belirle (görsel veya PDF)
    const mimeType = imageFile.type || 'image/jpeg'

    // Gemini API'ye istek gönder
    const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: `Bu bir sınav sonuç belgesidir. Lütfen bu belgeyi detaylıca analiz et ve Türkçe olarak kapsamlı bir EĞİTİM KOÇLUĞU RAPORU hazırla. 

ÖNEMLİ TALİMATLAR:
1. Belgedeki TÜM dersleri, konu başlıklarını ve puanları tespit et
2. Her ders için net puanları ve başarı yüzdelerini belirt
3. Zayıf konuları öncelik sırasına göre sırala
4. Her zayıf konu için SPESİFİK çalışma önerileri ver
5. Raporu yapılandırılmış ve okunabilir formatta hazırla

RAPOR FORMATI (Aşağıdaki başlıkları mutlaka kullan):

📊 GENEL PERFORMANS DEĞERLENDİRMESİ
- Toplam puan: [puan]
- Başarı durumu: [Başarılı/Orta/Başarısız]
- Genel değerlendirme: [2-3 cümle]

📚 DERS BAZINDA DETAYLI ANALİZ
Her ders için şu bilgileri ver:
- Ders Adı: [ders adı]
- Puan: [puan/maksimum puan]
- Başarı Yüzdesi: [%]
- Durum: [Güçlü/Orta/Zayıf]
- Değerlendirme: [Kısa analiz]

🎯 KONU BAŞLIKLARINA GÖRE ANALİZ
Belgede görünen her konu başlığı için:
- Konu Adı: [konu]
- Durum: [İyi/Orta/Zayıf]
- Not: [Kısa değerlendirme]

✅ GÜÇLÜ YÖNLER
- [Ders/Konu 1]: [Neden güçlü olduğu]
- [Ders/Konu 2]: [Neden güçlü olduğu]
- [Devam et...]

⚠️ ZAYIF YÖNLER (Öncelik Sırasına Göre)
1. [Ders/Konu 1] - [Puan/Seviye]: [Neden zayıf]
2. [Ders/Konu 2] - [Puan/Seviye]: [Neden zayıf]
3. [Devam et...]

💡 KİŞİSELLEŞTİRİLMİŞ ÇALIŞMA ÖNERİLERİ
Her zayıf konu için detaylı öneriler:

🔸 [Zayıf Konu 1]:
- Çalışma Stratejisi: [Nasıl çalışılmalı]
- Önerilen Kaynaklar: [Hangi kaynaklar kullanılmalı]
- Pratik Önerileri: [Ne tür sorular çözülmeli]
- Süre: [Haftada kaç saat ayrılmalı]

🔸 [Zayıf Konu 2]:
- [Aynı format...]

📅 ÖNCELİKLİ ÇALIŞMA PLANI (İlk 4 Hafta)
Hafta 1:
- [Konu 1]: [Çalışma içeriği]
- [Konu 2]: [Çalışma içeriği]

Hafta 2:
- [Konu 3]: [Çalışma içeriği]
- [Devam et...]

🎯 GELİŞİM HEDEFLERİ
- Kısa Vade (1 ay): [Hedefler]
- Orta Vade (3 ay): [Hedefler]
- Uzun Vade (6 ay): [Hedefler]

💪 MOTİVASYON MESAJI
[Öğrenciyi destekleyici ve motive edici 2-3 cümle]

Raporu profesyonel, yapıcı ve motive edici bir tonla yaz. Öğrenciyi destekleyici ve yol gösterici ol. Belgede görünen TÜM bilgileri kullan ve hiçbir detayı atlama.`,
              },
              {
                inlineData: {
                  mimeType: mimeType,
                  data: base64Image,
                },
              },
            ],
          },
        ],
        generationConfig: {
          maxOutputTokens: 4000,
          temperature: 0.7,
        },
      }),
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(
        errorData.error?.message || `API hatası: ${response.status} ${response.statusText}`
      )
    }

    const data = await response.json()
    const analysisText = data.candidates?.[0]?.content?.parts?.[0]?.text || 'Analiz tamamlanamadı.'

    // Rapor objesini oluştur
    const report: AIReport = {
      description: 'Sınav sonucu analizi tamamlandı',
      analysis: analysisText,
      timestamp: new Date(),
    }

    return report
  } catch (error) {
    if (error instanceof Error) {
      throw error
    }
    throw new Error('Bilinmeyen bir hata oluştu')
  }
}

/**
 * Birden fazla görsel veya PDF dosyasını analiz eder
 */
export const analyzeImages = async (files: File[]): Promise<AIReport> => {
  if (!GEMINI_API_KEY) {
    throw new Error('Gemini API anahtarı bulunamadı. Lütfen VITE_GEMINI_API_KEY environment variable\'ını ayarlayın.')
  }

  if (files.length === 0) {
    throw new Error('Analiz edilecek dosya bulunamadı.')
  }

  try {
    // Tüm dosyaları base64 formatına dönüştür
    const filePromises = files.map((file) => convertImageToBase64(file))
    const base64Files = await Promise.all(filePromises)

    // Parts array'ini oluştur (metin + tüm görseller)
    const parts: any[] = [
      {
        text: `Bu ${files.length} adet sınav sonuç belgesidir. Lütfen TÜM belgeleri detaylıca analiz et ve Türkçe olarak kapsamlı bir EĞİTİM KOÇLUĞU RAPORU hazırla. 

ÖNEMLİ TALİMATLAR:
1. TÜM belgelerdeki dersleri, konu başlıklarını ve puanları tespit et
2. Her ders için net puanları ve başarı yüzdelerini belirt
3. Tüm belgelerdeki bilgileri birleştirerek kapsamlı bir analiz yap
4. Zayıf konuları öncelik sırasına göre sırala
5. Her zayıf konu için SPESİFİK çalışma önerileri ver
6. Raporu yapılandırılmış ve okunabilir formatta hazırla

RAPOR FORMATI (Aşağıdaki başlıkları mutlaka kullan):

📊 GENEL PERFORMANS DEĞERLENDİRMESİ
- Toplam puan: [puan]
- Başarı durumu: [Başarılı/Orta/Başarısız]
- Genel değerlendirme: [2-3 cümle]
- Analiz edilen belge sayısı: ${files.length}

📚 DERS BAZINDA DETAYLI ANALİZ
Her ders için şu bilgileri ver:
- Ders Adı: [ders adı]
- Puan: [puan/maksimum puan]
- Başarı Yüzdesi: [%]
- Durum: [Güçlü/Orta/Zayıf]
- Değerlendirme: [Kısa analiz]

🎯 KONU BAŞLIKLARINA GÖRE ANALİZ
Belgelerde görünen her konu başlığı için:
- Konu Adı: [konu]
- Durum: [İyi/Orta/Zayıf]
- Not: [Kısa değerlendirme]

✅ GÜÇLÜ YÖNLER
- [Ders/Konu 1]: [Neden güçlü olduğu]
- [Ders/Konu 2]: [Neden güçlü olduğu]
- [Devam et...]

⚠️ ZAYIF YÖNLER (Öncelik Sırasına Göre)
1. [Ders/Konu 1] - [Puan/Seviye]: [Neden zayıf]
2. [Ders/Konu 2] - [Puan/Seviye]: [Neden zayıf]
3. [Devam et...]

💡 KİŞİSELLEŞTİRİLMİŞ ÇALIŞMA ÖNERİLERİ
Her zayıf konu için detaylı öneriler:

🔸 [Zayıf Konu 1]:
- Çalışma Stratejisi: [Nasıl çalışılmalı]
- Önerilen Kaynaklar: [Hangi kaynaklar kullanılmalı]
- Pratik Önerileri: [Ne tür sorular çözülmeli]
- Süre: [Haftada kaç saat ayrılmalı]

🔸 [Zayıf Konu 2]:
- [Aynı format...]

📅 ÖNCELİKLİ ÇALIŞMA PLANI (İlk 4 Hafta)
Hafta 1:
- [Konu 1]: [Çalışma içeriği]
- [Konu 2]: [Çalışma içeriği]

Hafta 2:
- [Konu 3]: [Çalışma içeriği]
- [Devam et...]

🎯 GELİŞİM HEDEFLERİ
- Kısa Vade (1 ay): [Hedefler]
- Orta Vade (3 ay): [Hedefler]
- Uzun Vade (6 ay): [Hedefler]

💪 MOTİVASYON MESAJI
[Öğrenciyi destekleyici ve motive edici 2-3 cümle]

Raporu profesyonel, yapıcı ve motive edici bir tonla yaz. Öğrenciyi destekleyici ve yol gösterici ol. TÜM belgelerde görünen bilgileri kullan ve hiçbir detayı atlama.`,
      },
    ]

    // Her dosyayı parts array'ine ekle
    files.forEach((file, index) => {
      const mimeType = file.type || 'image/jpeg'
      parts.push({
        inlineData: {
          mimeType: mimeType,
          data: base64Files[index],
        },
      })
    })

    // Gemini API'ye istek gönder
    const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            parts: parts,
          },
        ],
        generationConfig: {
          maxOutputTokens: 4000,
          temperature: 0.7,
        },
      }),
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(
        errorData.error?.message || `API hatası: ${response.status} ${response.statusText}`
      )
    }

    const data = await response.json()
    const analysisText = data.candidates?.[0]?.content?.parts?.[0]?.text || 'Analiz tamamlanamadı.'

    // Rapor objesini oluştur
    const report: AIReport = {
      description: `${files.length} dosyanın analizi tamamlandı`,
      analysis: analysisText,
      timestamp: new Date(),
    }

    return report
  } catch (error) {
    if (error instanceof Error) {
      throw error
    }
    throw new Error('Bilinmeyen bir hata oluştu')
  }
}
