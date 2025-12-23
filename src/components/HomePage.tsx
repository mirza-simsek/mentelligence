import './HomePage.css'
import ExamSlider from './ExamSlider'
import LearningStyleTest from './LearningStyleTest'

interface HomePageProps {
  onOpenModal: () => void
  onOpenProfile: () => void
}

const HomePage = ({ onOpenModal, onOpenProfile }: HomePageProps) => {
  return (
    <div className="homepage">
      {/* Header */}
      <header className="site-header">
        <div className="header-container">
          <h1 className="site-logo">Mentelligence</h1>
          <button className="profile-button" onClick={onOpenProfile} aria-label="Profil">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M10 10C12.7614 10 15 7.76142 15 5C15 2.23858 12.7614 0 10 0C7.23858 0 5 2.23858 5 5C5 7.76142 7.23858 10 10 10Z" fill="currentColor"/>
              <path d="M10 12C5.58172 12 2 13.7909 2 16V20H18V16C18 13.7909 14.4183 12 10 12Z" fill="currentColor"/>
            </svg>
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-container">
          <h1 className="hero-title">
            Sınav Sonuçlarınızı
            <span className="gradient-text"> Yapay Zeka ile Analiz Edin</span>
          </h1>
          <p className="hero-description">
            Mentelligence ile sınav sonuç belgenizi yükleyin, yapay zeka size 
            detaylı analiz raporu sunsun. Güçlü ve zayıf yönlerinizi keşfedin, 
            kişiselleştirilmiş öneriler alın ve başarınızı artırın.
          </p>
          <button className="cta-button" onClick={onOpenModal}>
            <span>Sınav Sonucunu Analiz Et</span>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path d="M7.5 15L12.5 10L7.5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        </div>
        
        {/* Exam Slider Section - Hero ile birleşik */}
        <ExamSlider />
      </section>

      {/* Features Section */}
      <section className="features-section">
        <div className="features-container">
          <h2 className="section-title">Neden Mentelligence?</h2>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">📊</div>
              <h3 className="feature-title">Detaylı Analiz</h3>
              <p className="feature-description">
                Sınav sonuçlarınızı kapsamlı bir şekilde analiz eder, 
                her konu başlığında performansınızı değerlendirir.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🎯</div>
              <h3 className="feature-title">Kişiselleştirilmiş Öneriler</h3>
              <p className="feature-description">
                Zayıf olduğunuz alanları tespit eder ve size özel 
                çalışma önerileri sunar.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">⚡</div>
              <h3 className="feature-title">Hızlı Sonuç</h3>
              <p className="feature-description">
                Görselinizi yükledikten saniyeler içinde detaylı 
                analiz raporunuzu alırsınız.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">📈</div>
              <h3 className="feature-title">Gelişim Takibi</h3>
              <p className="feature-description">
                Analiz raporları ile ilerlemenizi takip edebilir, 
                hedeflerinize daha hızlı ulaşabilirsiniz.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Learning Style Test Section */}
      <LearningStyleTest />

      {/* How It Works Section */}
      <section className="how-it-works-section">
        <div className="how-it-works-container">
          <h2 className="section-title">Nasıl Çalışır?</h2>
          <div className="steps-container">
            <div className="step-item">
              <div className="step-number">1</div>
              <h3 className="step-title">Sınav Sonucunu Yükle</h3>
              <p className="step-description">
                Sınav sonuç belgenizin fotoğrafını veya PDF'ini yükleyin
              </p>
            </div>
            <div className="step-arrow">→</div>
            <div className="step-item">
              <div className="step-number">2</div>
              <h3 className="step-title">Yapay Zeka Analiz Etsin</h3>
              <p className="step-description">
                Gelişmiş AI teknolojisi görselinizi analiz eder
              </p>
            </div>
            <div className="step-arrow">→</div>
            <div className="step-item">
              <div className="step-number">3</div>
              <h3 className="step-title">Detaylı Raporu Al</h3>
              <p className="step-description">
                Kişiselleştirilmiş analiz raporunuzu anında görüntüleyin
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="cta-container">
          <h2 className="cta-title">Hemen Başlayın</h2>
          <p className="cta-description">
            Sınav sonuçlarınızı analiz ettirmek için tek yapmanız gereken 
            bir tık uzakta!
          </p>
          <button className="cta-button-secondary" onClick={onOpenModal}>
            Ücretsiz Analiz Başlat
          </button>
        </div>
      </section>
    </div>
  )
}

export default HomePage

