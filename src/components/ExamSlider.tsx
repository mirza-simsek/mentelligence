import { useState, useEffect } from 'react'
import './ExamSlider.css'

interface Exam {
  id: string
  name: string
  fullName: string
  icon: string
  topics: string[]
}

const exams: Exam[] = [
  {
    id: 'lgs',
    name: 'LGS',
    fullName: 'Liselere Geçiş Sınavı',
    icon: '🎓',
    topics: [
      'Türkçe',
      'Matematik',
      'Fen Bilimleri',
      'T.C. İnkılap Tarihi',
      'İngilizce',
      'Din Kültürü ve Ahlak Bilgisi',
    ],
  },
  {
    id: 'tyt',
    name: 'YKS-TYT',
    fullName: 'Temel Yeterlilik Testi',
    icon: '📚',
    topics: [
      'Türkçe',
      'Matematik',
      'Geometri',
      'Fizik',
      'Kimya',
      'Biyoloji',
      'Tarih',
      'Coğrafya',
      'Felsefe',
    ],
  },
  {
    id: 'ayt',
    name: 'YKS-AYT',
    fullName: 'Alan Yeterlilik Testi',
    icon: '🎯',
    topics: [
      'Matematik',
      'Fizik',
      'Kimya',
      'Biyoloji',
      'Edebiyat',
      'Tarih',
      'Coğrafya',
      'Felsefe Grubu',
    ],
  },
  {
    id: 'kpss',
    name: 'KPSS',
    fullName: 'Kamu Personeli Seçme Sınavı',
    icon: '💼',
    topics: [
      'Genel Kültür',
      'Genel Yetenek',
      'Eğitim Bilimleri',
      'Alan Bilgisi',
    ],
  },
  {
    id: 'ales',
    name: 'ALES',
    fullName: 'Akademik Personel ve Lisansüstü Eğitimi Giriş Sınavı',
    icon: '🔬',
    topics: [
      'Sözel Bölüm',
      'Sayısal Bölüm',
      'Mantıksal Akıl Yürütme',
    ],
  },
  {
    id: 'dgs',
    name: 'DGS',
    fullName: 'Dikey Geçiş Sınavı',
    icon: '📖',
    topics: [
      'Sözel Bölüm',
      'Sayısal Bölüm',
    ],
  },
  {
    id: 'yds',
    name: 'YDS',
    fullName: 'Yabancı Dil Bilgisi Seviye Tespit Sınavı',
    icon: '🌍',
    topics: [
      'İngilizce',
      'Almanca',
      'Fransızca',
      'Arapça',
      'Rusça',
    ],
  },
]

const ExamSlider = () => {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isAutoPlaying, setIsAutoPlaying] = useState(true)

  useEffect(() => {
    if (!isAutoPlaying) return

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % exams.length)
    }, 5000) // Her 5 saniyede bir değişir

    return () => clearInterval(interval)
  }, [isAutoPlaying])

  const goToSlide = (index: number) => {
    setCurrentIndex(index)
    setIsAutoPlaying(false)
    setTimeout(() => setIsAutoPlaying(true), 10000) // 10 saniye sonra tekrar otomatik başlar
  }

  return (
    <div className="exam-slider-wrapper">
      <div className="exam-slider-container">
        <div className="slider-wrapper">
          <div className="slider-content">
            <div
              className="slider-track"
              style={{
                transform: `translateX(-${currentIndex * 100}%)`,
              }}
            >
              {exams.map((exam) => (
                <div key={exam.id} className="exam-slide">
                  <div className="exam-card">
                    <div className="exam-header">
                      <div className="exam-icon">{exam.icon}</div>
                      <div className="exam-title-group">
                        <h3 className="exam-name">{exam.name}</h3>
                        <p className="exam-full-name">{exam.fullName}</p>
                      </div>
                    </div>

                    <div className="exam-topics">
                      <h4 className="topics-title">Konu Başlıkları:</h4>
                      <div className="topics-grid">
                        {exam.topics.map((topic, index) => (
                          <div key={index} className="topic-badge">
                            {topic}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        <div className="slider-dots">
          {exams.map((_, index) => (
            <button
              key={index}
              className={`slider-dot ${index === currentIndex ? 'active' : ''}`}
              onClick={() => goToSlide(index)}
              aria-label={`Slide ${index + 1}`}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

export default ExamSlider

