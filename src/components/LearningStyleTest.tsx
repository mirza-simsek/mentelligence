import { useState, useEffect } from 'react'
import './LearningStyleTest.css'
import { LearningStyle, LearningStyleTestResult, LearningStyleQuestion } from '../types'

const QUESTIONS: LearningStyleQuestion[] = [
  {
    id: 1,
    question: 'Yeni bir konuyu öğrenirken en çok hangi yöntemi tercih edersiniz?',
    options: [
      { text: 'Okumak ve yazmak', style: 'visual' },
      { text: 'Dinlemek ve tartışmak', style: 'auditory' },
      { text: 'Uygulamak ve denemek', style: 'kinesthetic' }
    ]
  },
  {
    id: 2,
    question: 'Bir şeyi hatırlamak istediğinizde ne yaparsınız?',
    options: [
      { text: 'Görsel olarak hatırlamaya çalışırım', style: 'visual' },
      { text: 'Sesli olarak tekrar ederim', style: 'auditory' },
      { text: 'Yazarak veya çizerek hatırlarım', style: 'kinesthetic' }
    ]
  },
  {
    id: 3,
    question: 'Ders çalışırken en verimli olduğunuz ortam hangisidir?',
    options: [
      { text: 'Sessiz bir kütüphane, görsel materyallerle', style: 'visual' },
      { text: 'Müzik dinleyerek veya sesli kayıtlar dinleyerek', style: 'auditory' },
      { text: 'Notlar alarak ve uygulamalar yaparak', style: 'kinesthetic' }
    ]
  },
  {
    id: 4,
    question: 'Bir konuyu anlamakta zorlandığınızda ne yaparsınız?',
    options: [
      { text: 'Görsel şemalar ve diyagramlar çizerim', style: 'visual' },
      { text: 'Başkasına anlatırım veya sesli düşünürüm', style: 'auditory' },
      { text: 'Pratik örneklerle denemeler yaparım', style: 'kinesthetic' }
    ]
  },
  {
    id: 5,
    question: 'Yeni bir bilgiyi öğrenirken hangisi size daha yardımcı olur?',
    options: [
      { text: 'Görsel sunumlar ve grafikler', style: 'visual' },
      { text: 'Sözlü açıklamalar ve tartışmalar', style: 'auditory' },
      { text: 'Uygulamalı aktiviteler ve deneyler', style: 'kinesthetic' }
    ]
  },
  {
    id: 6,
    question: 'Sınav öncesi hazırlanırken nasıl çalışırsınız?',
    options: [
      { text: 'Notları okuyup, renkli kalemlerle işaretlerim', style: 'visual' },
      { text: 'Sesli olarak tekrar ederim veya kayıt dinlerim', style: 'auditory' },
      { text: 'Yazarak ve problem çözerek pratik yaparım', style: 'kinesthetic' }
    ]
  },
  {
    id: 7,
    question: 'Bir yeri tarif ederken hangi yöntemi kullanırsınız?',
    options: [
      { text: 'Harita çizerim veya görsel olarak gösteririm', style: 'visual' },
      { text: 'Sözel olarak detaylı anlatırım', style: 'auditory' },
      { text: 'Yol tarifini adım adım uygulamalı gösteririm', style: 'kinesthetic' }
    ]
  },
  {
    id: 8,
    question: 'En iyi öğrendiğiniz ders türü hangisidir?',
    options: [
      { text: 'Görsel içerikli dersler (coğrafya, tarih)', style: 'visual' },
      { text: 'Sözel ve tartışmalı dersler (edebiyat, felsefe)', style: 'auditory' },
      { text: 'Uygulamalı dersler (fen, matematik)', style: 'kinesthetic' }
    ]
  }
]

const STORAGE_KEY = 'learningStyleTestResult'

const LearningStyleTest = () => {
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [answers, setAnswers] = useState<Record<number, LearningStyle>>({})
  const [result, setResult] = useState<LearningStyleTestResult | null>(null)
  const [isCompleted, setIsCompleted] = useState(false)

  useEffect(() => {
    // localStorage'dan sonuçları yükle
    const savedResult = localStorage.getItem(STORAGE_KEY)
    if (savedResult) {
      try {
        const parsed = JSON.parse(savedResult)
        setResult(parsed)
        setIsCompleted(true)
      } catch (error) {
        console.error('Error loading saved result:', error)
      }
    }
  }, [])

  const handleAnswer = (style: LearningStyle) => {
    const newAnswers = {
      ...answers,
      [QUESTIONS[currentQuestion].id]: style
    }
    setAnswers(newAnswers)

    if (currentQuestion < QUESTIONS.length - 1) {
      setCurrentQuestion(currentQuestion + 1)
    } else {
      calculateResult(newAnswers)
    }
  }

  const calculateResult = (finalAnswers: Record<number, LearningStyle>) => {
    let visualScore = 0
    let auditoryScore = 0
    let kinestheticScore = 0

    Object.values(finalAnswers).forEach(style => {
      if (style === 'visual') visualScore++
      else if (style === 'auditory') auditoryScore++
      else if (style === 'kinesthetic') kinestheticScore++
    })

    let dominantStyle: LearningStyle = 'visual'
    if (auditoryScore > visualScore && auditoryScore > kinestheticScore) {
      dominantStyle = 'auditory'
    } else if (kinestheticScore > visualScore && kinestheticScore > auditoryScore) {
      dominantStyle = 'kinesthetic'
    }

    const testResult: LearningStyleTestResult = {
      style: dominantStyle,
      visualScore,
      auditoryScore,
      kinestheticScore,
      timestamp: Date.now()
    }

    setResult(testResult)
    setIsCompleted(true)
    
    // localStorage'a kaydet
    localStorage.setItem(STORAGE_KEY, JSON.stringify(testResult))
  }

  const handleRestart = () => {
    setCurrentQuestion(0)
    setAnswers({})
    setResult(null)
    setIsCompleted(false)
    localStorage.removeItem(STORAGE_KEY)
  }

  const getStyleLabel = (style: LearningStyle): string => {
    switch (style) {
      case 'visual':
        return 'Görsel (Okuyarak)'
      case 'auditory':
        return 'İşitsel (Dinleyerek)'
      case 'kinesthetic':
        return 'Kinestetik (Yazarak)'
      default:
        return ''
    }
  }

  const getStyleDescription = (style: LearningStyle): string => {
    switch (style) {
      case 'visual':
        return 'Görsel öğrenenler, okuma ve görsel materyallerle daha iyi öğrenirler. Notlar almak, grafikler ve diyagramlar kullanmak sizin için idealdir.'
      case 'auditory':
        return 'İşitsel öğrenenler, dinleyerek ve tartışarak daha iyi öğrenirler. Sesli kayıtlar dinlemek ve konuları sesli olarak tekrar etmek sizin için idealdir.'
      case 'kinesthetic':
        return 'Kinestetik öğrenenler, yazarak ve uygulayarak daha iyi öğrenirler. Notlar yazmak, problem çözmek ve pratik yapmak sizin için idealdir.'
      default:
        return ''
    }
  }

  if (isCompleted && result) {
    return (
      <section className="learning-style-test-section">
        <div className="learning-style-container">
          <h2 className="section-title">Öğrenme Stili Testi Sonucu</h2>
          <div className="result-card">
            <div className="result-header">
              <div className={`style-icon ${result.style}`}>
                {result.style === 'visual' && '👁️'}
                {result.style === 'auditory' && '👂'}
                {result.style === 'kinesthetic' && '✍️'}
              </div>
              <h3 className="result-title">{getStyleLabel(result.style)}</h3>
            </div>
            <p className="result-description">{getStyleDescription(result.style)}</p>
            
            <div className="scores-container">
              <div className="score-item">
                <span className="score-label">Görsel:</span>
                <div className="score-bar">
                  <div 
                    className="score-fill visual" 
                    style={{ width: `${(result.visualScore / QUESTIONS.length) * 100}%` }}
                  ></div>
                </div>
                <span className="score-value">{result.visualScore}/{QUESTIONS.length}</span>
              </div>
              <div className="score-item">
                <span className="score-label">İşitsel:</span>
                <div className="score-bar">
                  <div 
                    className="score-fill auditory" 
                    style={{ width: `${(result.auditoryScore / QUESTIONS.length) * 100}%` }}
                  ></div>
                </div>
                <span className="score-value">{result.auditoryScore}/{QUESTIONS.length}</span>
              </div>
              <div className="score-item">
                <span className="score-label">Kinestetik:</span>
                <div className="score-bar">
                  <div 
                    className="score-fill kinesthetic" 
                    style={{ width: `${(result.kinestheticScore / QUESTIONS.length) * 100}%` }}
                  ></div>
                </div>
                <span className="score-value">{result.kinestheticScore}/{QUESTIONS.length}</span>
              </div>
            </div>

            <button className="restart-button" onClick={handleRestart}>
              Testi Tekrar Yap
            </button>
          </div>
        </div>
      </section>
    )
  }

  const progress = ((currentQuestion + 1) / QUESTIONS.length) * 100

  return (
    <section className="learning-style-test-section">
      <div className="learning-style-container">
        <h2 className="section-title">Öğrenme Stili Testi</h2>
        <p className="test-description">
          Size en uygun öğrenme stilini keşfedin. Aşağıdaki sorulara samimi cevaplar verin.
        </p>

        <div className="test-card">
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${progress}%` }}></div>
          </div>
          <div className="progress-text">
            Soru {currentQuestion + 1} / {QUESTIONS.length}
          </div>

          <div className="question-container">
            <h3 className="question-text">{QUESTIONS[currentQuestion].question}</h3>
            <div className="options-container">
              {QUESTIONS[currentQuestion].options.map((option, index) => (
                <button
                  key={index}
                  className="option-button"
                  onClick={() => handleAnswer(option.style)}
                >
                  {option.text}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default LearningStyleTest



