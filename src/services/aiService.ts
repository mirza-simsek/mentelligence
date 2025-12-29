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
 * Ortak prompt metnini oluşturur
 */
const createPrompt = (isMultipleFiles: boolean, fileCount?: number): string => {
  const fileInfo = isMultipleFiles 
    ? `Bu ${fileCount} adet sınav sonuç belgesidir. Lütfen TÜM belgeleri detaylıca analiz et`
    : `Bu bir sınav sonuç belgesidir. Lütfen bu belgeyi detaylıca analiz et`
  
  const instructions = isMultipleFiles
    ? `1. ÖNCE her belgedeki sınavın ne sınavı olduğunu belirle (hangi ders, hangi konu, sınav türü - ara sınav, final, quiz vb.)
2. TÜM belgelerdeki TÜM soruları tespit et ve her soruyu doğru/yanlış olarak değerlendir
3. Yanlış cevaplanan her soru için hangi konuya/kavrama çalışılması gerektiğini belirt
4. TÜM belgelerdeki dersleri, konu başlıklarını ve puanları tespit et
5. Her ders için net puanları ve başarı yüzdelerini belirt
6. Tüm belgelerdeki bilgileri birleştirerek kapsamlı bir analiz yap
7. Zayıf konuları öncelik sırasına göre sırala
8. Her zayıf konu için SPESİFİK ve DETAYLI çalışma önerileri ver
9. Raporu DOĞAL, AKICI ve PROFESYONEL bir dille yaz. İnsan bir eğitim koçu gibi yazıyor gibi görünsün
10. Markdown formatları kullanma (**, ###, *, - gibi işaretler kullanma). Sadece düz metin, paragraflar ve başlıklar kullan
11. Her bölümü EN AZ 3-4 paragraf halinde, akıcı cümlelerle doldur
12. Analiz yaparken belgelerdeki her sayıyı, her puanı ve her konuyu mutlaka değerlendir
13. Kısa ve yüzeysel cevaplar verme, her konuyu derinlemesine analiz et
14. Tüm belgeler arasındaki ilişkileri ve trendleri analiz et
15. "ÖNEMLİ NOT" gibi mekanik uyarılar ekleme. Bilgileri doğal şekilde metne dahil et
16. Raporu samimi ama profesyonel bir tonla yaz. Öğrenciyle konuşuyormuş gibi, ama eğitim koçu kimliğini koru
17. Madde işaretleri yerine paragraflar kullan. Sadece gerekli yerlerde numaralı listeler kullan`
    : `1. ÖNCE sınavın ne sınavı olduğunu belirle (hangi ders, hangi konu, sınav türü - ara sınav, final, quiz vb.)
2. Belgedeki TÜM soruları tespit et ve her soruyu doğru/yanlış olarak değerlendir
3. Yanlış cevaplanan her soru için hangi konuya/kavrama çalışılması gerektiğini belirt
4. Belgedeki TÜM dersleri, konu başlıklarını ve puanları tespit et
5. Her ders için net puanları ve başarı yüzdelerini belirt
6. Zayıf konuları öncelik sırasına göre sırala
7. Her zayıf konu için SPESİFİK ve DETAYLI çalışma önerileri ver
8. Raporu DOĞAL, AKICI ve PROFESYONEL bir dille yaz. İnsan bir eğitim koçu gibi yazıyor gibi görünsün
9. Markdown formatları kullanma (**, ###, *, - gibi işaretler kullanma). Sadece düz metin, paragraflar ve başlıklar kullan
10. Her bölümü EN AZ 3-4 paragraf halinde, akıcı cümlelerle doldur
11. Analiz yaparken belgedeki her sayıyı, her puanı ve her konuyu mutlaka değerlendir
12. Kısa ve yüzeysel cevaplar verme, her konuyu derinlemesine analiz et
13. "ÖNEMLİ NOT" gibi mekanik uyarılar ekleme. Bilgileri doğal şekilde metne dahil et
14. Raporu samimi ama profesyonel bir tonla yaz. Öğrenciyle konuşuyormuş gibi, ama eğitim koçu kimliğini koru
15. Madde işaretleri yerine paragraflar kullan. Sadece gerekli yerlerde numaralı listeler kullan`

  const sinavBilgisi = isMultipleFiles
    ? `SINAV BİLGİSİ
Raporun en başında, analiz edilen tüm belgelerdeki sınavların ne sınavı olduğunu KISACA belirt. Her belge için: Hangi ders? Hangi konu veya konular? Sınav türü nedir (ara sınav, final, quiz, vize vb.)? Sınav tarihi varsa belirt. Analiz edilen belge sayısını (${fileCount}) doğal şekilde metne dahil et. Bu bilgileri KISA ve ÖZ bir şekilde, EN FAZLA 1 paragraf olarak yaz. Detaylı açıklamalar yapma, sadece temel bilgileri ver.`
    : `SINAV BİLGİSİ
Raporun en başında, bu sınavın ne sınavı olduğunu KISACA belirt. Hangi ders? Hangi konu veya konular? Sınav türü nedir (ara sınav, final, quiz, vize vb.)? Sınav tarihi varsa belirt. Bu bilgileri KISA ve ÖZ bir şekilde, EN FAZLA 1 paragraf olarak yaz. Detaylı açıklamalar yapma, sadece temel bilgileri ver.`

  const soruAnalizi = isMultipleFiles
    ? `SORU BAZINDA DETAYLI ANALİZ
ÖNCE kısa bir özet ver:
- Doğru cevaplanan sorular: [soru numaralarını listeleyin, örn: 1, 2, 3, 5, 7]
- Yanlış cevaplanan sorular: [soru numaralarını listeleyin, örn: 4, 6, 8]

SONRA sadece yanlış cevaplanan sorular için detaylı açıklama yap. Her yanlış soru için:
- Hangi belgede olduğu
- Soru numarası
- Hangi konuya/kavrama çalışılması gerektiği
- Sorunun hangi konu başlığına ait olduğu
- Neden yanlış cevap verilmiş olabileceği (kısa)

Doğru cevaplanan sorular için detaylı açıklama yapma, sadece yanlış olanları açıkla. Her yanlış soru için EN FAZLA 2-3 cümle yaz.`
    : `SORU BAZINDA DETAYLI ANALİZ
ÖNCE kısa bir özet ver:
- Doğru cevaplanan sorular: [soru numaralarını listeleyin, örn: 1, 2, 3, 5, 7]
- Yanlış cevaplanan sorular: [soru numaralarını listeleyin, örn: 4, 6, 8]

SONRA sadece yanlış cevaplanan sorular için detaylı açıklama yap. Her yanlış soru için:
- Soru numarası
- Hangi konuya/kavrama çalışılması gerektiği
- Sorunun hangi konu başlığına ait olduğu
- Neden yanlış cevap verilmiş olabileceği (kısa)

Doğru cevaplanan sorular için detaylı açıklama yapma, sadece yanlış olanları açıkla. Her yanlış soru için EN FAZLA 2-3 cümle yaz.`

  const genelPerformans = isMultipleFiles
    ? `GENEL PERFORMANS DEĞERLENDİRMESİ
Bu bölümü paragraflar halinde yaz. Toplam puanı, başarı durumunu ve genel değerlendirmeyi doğal cümlelerle açıkla. EN AZ 4-5 paragraf yaz. Öğrencinin genel durumunu, güçlü ve zayıf yönlerini, potansiyelini ve gelişim alanlarını kapsamlı şekilde anlat. Analiz edilen belge sayısını (${fileCount}) doğal şekilde metne dahil et. Eğer belgelerde sınıf ortalaması varsa, öğrencinin performansını bununla karşılaştır. Tüm belgeler arasındaki gelişim trendini detaylıca analiz et. Hangi derslerde ilerleme var? Hangi derslerde gerileme? Nedenleri neler?`
    : `GENEL PERFORMANS DEĞERLENDİRMESİ
Bu bölümü paragraflar halinde yaz. Toplam puanı, başarı durumunu ve genel değerlendirmeyi doğal cümlelerle açıkla. EN AZ 4-5 paragraf yaz. Öğrencinin genel durumunu, güçlü ve zayıf yönlerini, potansiyelini ve gelişim alanlarını kapsamlı şekilde anlat. Eğer belgede sınıf ortalaması veya önceki sınavlar varsa, bunları doğal şekilde metne dahil et.`

  const konuAnalizi = isMultipleFiles
    ? `KONU BAŞLIKLARINA GÖRE ANALİZ
Belgelerde görünen her konu başlığı için ayrı paragraflar yaz. Her konu için EN AZ 3-4 paragraf yaz. Konu adını, puanını/seviyesini ve durumunu doğal şekilde açıkla. Bu konuda neden başarılı/başarısız? Hangi alt başlıklarda sorun var? Nasıl geliştirilebilir? İlgili dersle bağlantısını kur. Eğer aynı konu farklı belgelerde varsa, performans değişimini analiz et.`
    : `KONU BAŞLIKLARINA GÖRE ANALİZ
Belgede görünen her konu başlığı için ayrı paragraflar yaz. Her konu için EN AZ 3-4 paragraf yaz. Konu adını, puanını/seviyesini ve durumunu doğal şekilde açıkla. Bu konuda neden başarılı/başarısız? Hangi alt başlıklarda sorun var? Nasıl geliştirilebilir? İlgili dersle bağlantısını kur.`

  const ortakBölümler = `GÜÇLÜ YÖNLER
Bu bölümü paragraflar halinde yaz. Her güçlü yön için EN AZ 2-3 paragraf yaz. Neden güçlü olduğunu detaylı açıkla. Bu güçlü yönü nasıl koruyabilir ve diğer alanlara nasıl transfer edebilir? TÜM güçlü yönleri doğal bir akışla anlat.

ZAYIF YÖNLER
Bu bölümü paragraflar halinde yaz. Zayıf yönleri öncelik sırasına göre anlat. Her zayıf yön için EN AZ 3-4 paragraf yaz. Neden zayıf olduğunu detaylı açıkla. Hangi alt konularda sorun var? Bu zayıflığın temel nedenleri neler olabilir? TÜM zayıf yönleri öncelik sırasına göre doğal bir akışla anlat.

KİŞİSELLEŞTİRİLMİŞ ÇALIŞMA ÖNERİLERİ
Her zayıf konu için ayrı bir bölüm oluştur. Her konu için EN AZ 8-10 paragraf yaz. Çalışma stratejisini, önerilen kaynakları, pratik önerilerini, süreyi, öğrenme yöntemlerini ve izleme/değerlendirme yöntemlerini doğal paragraflar halinde açıkla. Nasıl çalışılmalı? Hangi yöntemler kullanılmalı? Neden bu yöntemler? Adım adım nasıl ilerlenmeli? Hangi kaynaklar kullanılmalı? Neden bu kaynaklar? Ne tür sorular çözülmeli? Hangi seviyeden başlanmalı? Günde kaç soru? Haftada kaç saat? Günlük/haftalık dağılım nasıl olmalı? İlerlemeyi nasıl takip edecek?

ÖNCELİKLİ ÇALIŞMA PLANI
İlk 4 hafta için detaylı plan hazırla. Her hafta için EN AZ 3-4 paragraf yaz. Hangi konulara odaklanılacak? Kaç saat ayrılacak? Hangi kaynaklar kullanılacak? Hangi sorular çözülecek? Hafta içi ve hafta sonu nasıl planlanmalı? Tekrar ve pekiştirme nasıl yapılmalı? Genel tekrar nasıl yapılmalı? Değerlendirme nasıl yapılmalı? Tüm bunları doğal paragraflar halinde anlat.

GELİŞİM HEDEFLERİ
Kısa vade (1 ay), orta vade (3 ay) ve uzun vade (6 ay) hedeflerini paragraflar halinde yaz. Her vade için EN AZ 3-4 spesifik ve ölçülebilir hedef belirle. Her hedef için nasıl ölçüleceğini doğal cümlelerle açıkla.

PERFORMANS İYİLEŞTİRME STRATEJİLERİ
Zaman yönetimi, motivasyon teknikleri, stres yönetimi ve öğrenme stratejileri hakkında paragraflar yaz. Nasıl plan yapmalı? Hangi saatlerde çalışmalı? Öğrenciyi motive edecek teknikler neler? Sınav kaygısı ve stresle nasıl başa çıkılır? Öğrencinin öğrenme stiline uygun stratejiler neler?

MOTİVASYON MESAJI
Öğrenciyi destekleyici ve motive edici EN AZ 5-6 paragraf yaz. Öğrencinin potansiyelini vurgula, başarılarını öne çıkar, zorlukların üstesinden gelebileceğini belirt, somut örnekler ver.`

  const belgeBilgisi = isMultipleFiles 
    ? `TÜM belgelerde görünen bilgileri kullan ve hiçbir detayı atlama.`
    : `Belgede görünen TÜM bilgileri kullan ve hiçbir detayı atlama.`

  return `${fileInfo} ve Türkçe olarak KAPSAMLI ve DETAYLI bir EĞİTİM KOÇLUĞU RAPORU hazırla. 

ÖNEMLİ TALİMATLAR:
${instructions}

RAPOR YAPISI (Aşağıdaki bölümleri kullan ama DOĞAL ve AKICI bir dille yaz):

${sinavBilgisi}

${soruAnalizi}

${genelPerformans}

${konuAnalizi}

${ortakBölümler}

ÖNEMLİ: Raporu tamamen doğal, akıcı Türkçe ile yaz. Markdown formatları (**, ###, *, -) kullanma. Sadece düz metin ve paragraflar kullan. Başlıkları da düz metin olarak yaz (örn: "GENEL PERFORMANS DEĞERLENDİRMESİ" şeklinde). Profesyonel ama samimi bir ton kullan. İnsan bir eğitim koçu gibi yazıyor gibi görünsün. ${belgeBilgisi} Kısa cevaplar verme, her bölümü DETAYLI ve KAPSAMLI doldur. Minimum 2000-3000 kelime civarında kapsamlı bir rapor hazırla.

KRİTİK: Raporu MUTLAKA TAMAMLA. Tüm bölümleri bitir. Raporun yarıda kesilmesine izin verme. MOTİVASYON MESAJI bölümünü mutlaka yaz ve raporu tamamla.`
}

/**
 * Gemini API'ye istek gönderir ve response'u işler
 */
const callGeminiAPI = async (parts: any[]): Promise<string> => {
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
        maxOutputTokens: 8000,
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
  return data.candidates?.[0]?.content?.parts?.[0]?.text || 'Analiz tamamlanamadı.'
}

/**
 * Görsel veya PDF dosyalarını analiz eder (tek veya çoklu dosya)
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

    // Prompt'u oluştur (tek dosya için false, çoklu dosya için true)
    const isMultipleFiles = files.length > 1
    const prompt = createPrompt(isMultipleFiles, files.length)

    // Parts array'ini oluştur (metin + tüm görseller)
    const parts: any[] = [{ text: prompt }]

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
    const analysisText = await callGeminiAPI(parts)

    // Rapor objesini oluştur
    const report: AIReport = {
      description: files.length === 1 
        ? 'Sınav sonucu analizi tamamlandı'
        : `${files.length} dosyanın analizi tamamlandı`,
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
