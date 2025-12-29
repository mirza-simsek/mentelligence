import { useState, useEffect } from 'react'
import './Profile.css'
import { LearningStyleTestResult, SavedAIReport } from '../types'
import AIReport from './AIReport'

const LEARNING_STYLE_STORAGE_KEY = 'learningStyleTestResult'
const ANALYSES_STORAGE_KEY = 'savedAnalyses'

interface ProfileProps {
  isOpen: boolean
  onClose: () => void
}

const Profile = ({ isOpen, onClose }: ProfileProps) => {
  const [learningStyleResult, setLearningStyleResult] = useState<LearningStyleTestResult | null>(null)
  const [analyses, setAnalyses] = useState<SavedAIReport[]>([])
  const [expandedAnalysisIndex, setExpandedAnalysisIndex] = useState<number | null>(null)

  useEffect(() => {
    if (isOpen) {
      // Öğrenme stili test sonucunu yükle
      const savedStyleResult = localStorage.getItem(LEARNING_STYLE_STORAGE_KEY)
      if (savedStyleResult) {
        try {
          setLearningStyleResult(JSON.parse(savedStyleResult))
        } catch (error) {
          console.error('Error loading learning style result:', error)
        }
      }

      // Analiz sonuçlarını yükle
      const savedAnalyses = localStorage.getItem(ANALYSES_STORAGE_KEY)
      if (savedAnalyses) {
        try {
          const parsed = JSON.parse(savedAnalyses)
          // En yeni analizler önce gelsin
          const sorted = parsed.sort((a: SavedAIReport, b: SavedAIReport) => b.timestamp - a.timestamp)
          setAnalyses(sorted)
        } catch (error) {
          console.error('Error loading analyses:', error)
        }
      }
    }
  }, [isOpen])

  const formatDate = (timestamp: number) => {
    return new Intl.DateTimeFormat('tr-TR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(timestamp))
  }

  const getStyleLabel = (style: string): string => {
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

  const toggleAnalysis = (index: number) => {
    setExpandedAnalysisIndex(expandedAnalysisIndex === index ? null : index)
  }

  const convertToAIReport = (savedReport: SavedAIReport) => {
    return {
      description: savedReport.description,
      analysis: savedReport.analysis,
      timestamp: new Date(savedReport.timestamp),
    }
  }

  if (!isOpen) return null

  return (
    <div className="profile-overlay" onClick={onClose}>
      <div className="profile-content" onClick={(e) => e.stopPropagation()}>
        <button className="profile-close" onClick={onClose}>
          ×
        </button>

        <div className="profile-header">
          <h2 className="profile-title">Profil</h2>
          <p className="profile-subtitle">Öğrenme stiliniz ve analiz geçmişiniz</p>
        </div>

        <div className="profile-sections">
          {/* Öğrenme Stili Bölümü */}
          {learningStyleResult ? (
            <section className="profile-section">
              <h3 className="section-title">Öğrenme Stili</h3>
              <div className="learning-style-card">
                <div className="style-header">
                  <div className={`style-icon-large ${learningStyleResult.style}`}>
                    {learningStyleResult.style === 'visual' && '👁️'}
                    {learningStyleResult.style === 'auditory' && '👂'}
                    {learningStyleResult.style === 'kinesthetic' && '✍️'}
                  </div>
                  <div className="style-info">
                    <h4 className="style-title">{getStyleLabel(learningStyleResult.style)}</h4>
                    <p className="style-date">Test Tarihi: {formatDate(learningStyleResult.timestamp)}</p>
                  </div>
                </div>
                <div className="style-scores">
                  <div className="score-row">
                    <span className="score-label">Görsel:</span>
                    <span className="score-value">{learningStyleResult.visualScore}/8</span>
                  </div>
                  <div className="score-row">
                    <span className="score-label">İşitsel:</span>
                    <span className="score-value">{learningStyleResult.auditoryScore}/8</span>
                  </div>
                  <div className="score-row">
                    <span className="score-label">Kinestetik:</span>
                    <span className="score-value">{learningStyleResult.kinestheticScore}/8</span>
                  </div>
                </div>
              </div>
            </section>
          ) : (
            <section className="profile-section">
              <h3 className="section-title">Öğrenme Stili</h3>
              <div className="empty-state">
                <p>Henüz öğrenme stili testi yapılmamış.</p>
                <p className="empty-hint">Ana sayfadaki testi tamamlayarak öğrenme stilinizi keşfedin.</p>
              </div>
            </section>
          )}

          {/* Analiz Sonuçları Bölümü */}
          <section className="profile-section">
            <h3 className="section-title">
              Analiz Geçmişi 
              {analyses.length > 0 && <span className="count-badge">{analyses.length}</span>}
            </h3>
            {analyses.length > 0 ? (
              <div className="analyses-list">
                {analyses.map((analysis, index) => (
                  <div key={index} className="analysis-card">
                    <div 
                      className="analysis-header"
                      onClick={() => toggleAnalysis(index)}
                    >
                      <div className="analysis-header-content">
                        <h4 className="analysis-title">{analysis.description}</h4>
                        <span className="analysis-date">{formatDate(analysis.timestamp)}</span>
                      </div>
                      <button className="expand-button">
                        {expandedAnalysisIndex === index ? '−' : '+'}
                      </button>
                    </div>
                    {expandedAnalysisIndex === index && (
                      <div className="analysis-content">
                        <AIReport report={convertToAIReport(analysis)} />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <p>Henüz analiz yapılmamış.</p>
                <p className="empty-hint">Sınav sonuçlarınızı analiz ettirerek detaylı raporlar alabilirsiniz.</p>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}

export default Profile



