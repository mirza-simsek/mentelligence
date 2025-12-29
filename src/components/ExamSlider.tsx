import React, { useState, useEffect, useCallback, useRef } from 'react';
import './ExamSlider.css';

// --- Type Definitions ---
interface Exam {
    id: string;
    name: string;
    fullName: string;
    icon: string;
    topics: string[];
}

// --- Data Constants ---
const EXAM_DATA: Exam[] = [
    {
        id: 'lgs',
        name: 'LGS',
        fullName: 'Liselere Geçiş Sınavı',
        icon: '🎓',
        topics: ['Türkçe', 'Matematik', 'Fen Bilimleri', 'T.C. İnkılap Tarihi', 'İngilizce', 'Din Kültürü'],
    },
    {
        id: 'tyt',
        name: 'YKS-TYT',
        fullName: 'Temel Yeterlilik Testi',
        icon: '📚',
        topics: ['Türkçe', 'Matematik', 'Geometri', 'Fizik', 'Kimya', 'Biyoloji', 'Tarih', 'Coğrafya', 'Felsefe'],
    },
    {
        id: 'ayt',
        name: 'YKS-AYT',
        fullName: 'Alan Yeterlilik Testi',
        icon: '🎯',
        topics: ['Matematik', 'Fizik', 'Kimya', 'Biyoloji', 'Edebiyat', 'Tarih', 'Coğrafya', 'Felsefe Grubu'],
    },
    {
        id: 'kpss',
        name: 'KPSS',
        fullName: 'Kamu Personeli Seçme Sınavı',
        icon: '💼',
        topics: ['Genel Kültür', 'Genel Yetenek', 'Eğitim Bilimleri', 'Alan Bilgisi'],
    },
    {
        id: 'ales',
        name: 'ALES',
        fullName: 'Akademik Personel ve Lisansüstü Eğitimi',
        icon: '🔬',
        topics: ['Sözel Bölüm', 'Sayısal Bölüm', 'Mantıksal Akıl Yürütme'],
    },
    {
        id: 'dgs',
        name: 'DGS',
        fullName: 'Dikey Geçiş Sınavı',
        icon: '📖',
        topics: ['Sözel Bölüm', 'Sayısal Bölüm'],
    },
    {
        id: 'yds',
        name: 'YDS',
        fullName: 'Yabancı Dil Bilgisi Seviye Tespit',
        icon: '🌍',
        topics: ['İngilizce', 'Almanca', 'Fransızca', 'Arapça', 'Rusça'],
    },
];

const AUTOPLAY_INTERVAL = 3000;

const ExamSlider: React.FC = () => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isPaused, setIsPaused] = useState(false);
    const touchStartX = useRef<number | null>(null);
    const touchEndX = useRef<number | null>(null);

    // --- Handlers ---

    const nextSlide = useCallback(() => {
        setCurrentIndex((prev) => (prev === EXAM_DATA.length - 1 ? 0 : prev + 1));
    }, []);

    const prevSlide = useCallback(() => {
        setCurrentIndex((prev) => (prev === 0 ? EXAM_DATA.length - 1 : prev - 1));
    }, []);

    const goToSlide = (index: number) => {
        setCurrentIndex(index);
    };

    // --- Effects ---

    // Autoplay Logic
    useEffect(() => {
        if (isPaused) return;

        const interval = setInterval(nextSlide, AUTOPLAY_INTERVAL);
        return () => clearInterval(interval);
    }, [isPaused, nextSlide]);

    // Keyboard Navigation
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'ArrowLeft') prevSlide();
            if (e.key === 'ArrowRight') nextSlide();
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [prevSlide, nextSlide]);

    // --- Swipe Logic (Mobile UX) ---
    const handleTouchStart = (e: React.TouchEvent) => {
        touchStartX.current = e.targetTouches[0].clientX;
        setIsPaused(true); // Touch sırasında slider durmalı
    };

    const handleTouchMove = (e: React.TouchEvent) => {
        touchEndX.current = e.targetTouches[0].clientX;
    };

    const handleTouchEnd = () => {
        setIsPaused(false);
        if (!touchStartX.current || !touchEndX.current) return;

        const distance = touchStartX.current - touchEndX.current;
        const isLeftSwipe = distance > 50;
        const isRightSwipe = distance < -50;

        if (isLeftSwipe) nextSlide();
        if (isRightSwipe) prevSlide();

        touchStartX.current = null;
        touchEndX.current = null;
    };

    return (
        <section
            className="exam-slider-wrapper"
            aria-label="Sınav Türleri ve Konuları"
        >
            <div className="exam-slider-container">
                <div className="exam-outer-card">
                    <div className="exam-slider-layout">
                        {/* Sol Taraf - Tanıtıcı Metin */}
                        <div className="exam-intro">
                            <h2 className="exam-intro-title">Yardımcı Olabileceğimiz Sınavlar</h2>
                            <p className="exam-intro-description">
                                Mentelligence ile birçok sınav türü için detaylı analiz raporu alabilirsiniz. 
                                Sınav sonuçlarınızı yükleyin, yapay zeka teknolojisi ile güçlü ve zayıf 
                                yönlerinizi keşfedin.
                            </p>
                        </div>

                        {/* Sağ Taraf - Kompakt Slider */}
                        <div className="exam-slider-section">
                            <div
                                className="slider-wrapper"
                                onMouseEnter={() => setIsPaused(true)}
                                onMouseLeave={() => setIsPaused(false)}
                            >
                                <div className="slider-content">
                                    <div
                                        className="slider-track"
                                        style={{ transform: `translateX(-${currentIndex * 100}%)` }}
                                        onTouchStart={handleTouchStart}
                                        onTouchMove={handleTouchMove}
                                        onTouchEnd={handleTouchEnd}
                                    >
                                        {EXAM_DATA.map((exam) => (
                                            <article key={exam.id} className="exam-slide">
                                                <div className="exam-card">
                                                    <header className="exam-header">
                                                        <div className="exam-icon" role="img" aria-label={`${exam.name} ikonu`}>
                                                            {exam.icon}
                                                        </div>
                                                        <div className="exam-title-group">
                                                            <h3 className="exam-name">{exam.name}</h3>
                                                            <p className="exam-full-name">{exam.fullName}</p>
                                                        </div>
                                                    </header>

                                                    <div className="exam-topics">
                                                        <h4 className="topics-title">Konu Başlıkları</h4>
                                                        <div className="topics-grid">
                                                            {exam.topics.map((topic, index) => (
                                                                <span key={index} className="topic-badge">
                                                                    {topic}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    </div>
                                                </div>
                                            </article>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* Pagination Dots */}
                            <div className="slider-dots">
                                {EXAM_DATA.map((_, index) => (
                                    <button
                                        key={index}
                                        className={`slider-dot ${index === currentIndex ? 'active' : ''}`}
                                        onClick={() => goToSlide(index)}
                                        aria-label={`${index + 1}. Sınava Git`}
                                        aria-current={index === currentIndex ? 'true' : 'false'}
                                    />
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default ExamSlider;