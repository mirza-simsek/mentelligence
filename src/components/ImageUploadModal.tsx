import { useRef, useEffect } from 'react'
import { ImageUploadState, UploadedFile, SavedAIReport } from '../types'
import { analyzeImages } from '../services/aiService'
import AIReport from './AIReport'
import './ImageUploadModal.css'

const ANALYSES_STORAGE_KEY = 'savedAnalyses'

interface ImageUploadModalProps {
  isOpen: boolean
  onClose: () => void
  uploadState: ImageUploadState
  setUploadState: React.Dispatch<React.SetStateAction<ImageUploadState>>
}

const ImageUploadModal = ({
  isOpen,
  onClose,
  uploadState,
  setUploadState,
}: ImageUploadModalProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const modalRef = useRef<HTMLDivElement>(null)

  // Modal dışına tıklandığında kapat
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(event.target as Node)) {
        onClose()
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
      document.body.style.overflow = 'hidden'
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.body.style.overflow = 'unset'
    }
  }, [isOpen, onClose])

  // ESC tuşu ile kapat
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    if (isOpen) {
      document.addEventListener('keydown', handleEscape)
    }

    return () => {
      document.removeEventListener('keydown', handleEscape)
    }
  }, [isOpen, onClose])

  const processFiles = (files: FileList | File[]) => {
    const fileArray = Array.from(files)

    fileArray.forEach((file) => {
      const isImage = file.type.startsWith('image/')
      const isPDF = file.type === 'application/pdf'

      if (isImage || isPDF) {
        const uploadedFile: UploadedFile = {
          file,
          preview: null,
          id: `${Date.now()}-${Math.random()}`,
        }

        if (isImage) {
          // Resim için önizleme oluştur
          const reader = new FileReader()
          reader.onloadend = () => {
            uploadedFile.preview = reader.result as string
            setUploadState((prev) => ({
              ...prev,
              files: [...prev.files, uploadedFile],
            }))
          }
          reader.readAsDataURL(file)
        } else {
          // PDF için direkt ekle
          setUploadState((prev) => ({
            ...prev,
            files: [...prev.files, uploadedFile],
          }))
        }
      }
    })
  }

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files
    if (!files || files.length === 0) return

    processFiles(files)
  }

  const handleDragOver = (event: React.DragEvent) => {
    event.preventDefault()
    event.stopPropagation()
  }

  const handleDrop = (event: React.DragEvent) => {
    event.preventDefault()
    event.stopPropagation()

    const files = event.dataTransfer.files
    if (!files || files.length === 0) return

    processFiles(files)
  }

  const handleRemoveFile = (id: string) => {
    setUploadState((prev) => ({
      ...prev,
      files: prev.files.filter((f) => f.id !== id),
    }))
  }

  const handleAnalyze = async () => {
    if (uploadState.files.length === 0) return

    setUploadState((prev) => ({
      ...prev,
      isAnalyzing: true,
      error: null,
    }))

    try {
      const files = uploadState.files.map((uf) => uf.file)
      const report = await analyzeImages(files)
      
      // Analiz sonucunu localStorage'a kaydet
      const savedReport: SavedAIReport = {
        description: report.description,
        analysis: report.analysis,
        timestamp: report.timestamp.getTime(),
      }
      
      const existingAnalyses = localStorage.getItem(ANALYSES_STORAGE_KEY)
      const analyses: SavedAIReport[] = existingAnalyses 
        ? JSON.parse(existingAnalyses) 
        : []
      
      analyses.push(savedReport)
      localStorage.setItem(ANALYSES_STORAGE_KEY, JSON.stringify(analyses))
      
      setUploadState((prev) => ({
        ...prev,
        isAnalyzing: false,
        report,
      }))
    } catch (error) {
      setUploadState((prev) => ({
        ...prev,
        isAnalyzing: false,
        error: error instanceof Error ? error.message : 'Analiz sırasında bir hata oluştu.',
      }))
    }
  }

  const handleReset = () => {
    setUploadState({
      files: [],
      isAnalyzing: false,
      report: null,
      error: null,
    })
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  if (!isOpen) return null

  return (
    <div className="modal-overlay">
      <div className="modal-content" ref={modalRef}>
        <button className="modal-close" onClick={onClose}>
          ×
        </button>

        <h2 className="modal-title">Sınav Sonucu Analizi</h2>

        {uploadState.files.length === 0 ? (
          <div
            className="upload-area"
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <div className="upload-area-content">
              <div className="upload-icon">📊</div>
              <p className="upload-text">
                Sınav sonuç belgelerinizi buraya sürükleyin veya tıklayarak seçin
              </p>
              <p className="upload-hint">PNG, JPG, PDF formatları desteklenir (Birden fazla dosya seçebilirsiniz)</p>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,application/pdf"
              multiple
              onChange={handleFileSelect}
              style={{ display: 'none' }}
            />
          </div>
        ) : (
          <div className="preview-container">
            <div className="files-grid">
              {uploadState.files.map((uploadedFile) => (
                <div key={uploadedFile.id} className="file-preview-item">
                  <button
                    className="file-remove-button"
                    onClick={() => handleRemoveFile(uploadedFile.id)}
                    aria-label="Dosyayı kaldır"
                  >
                    ×
                  </button>
                  {uploadedFile.preview ? (
                    <div className="file-preview-image">
                      <img
                        src={uploadedFile.preview}
                        alt={uploadedFile.file.name}
                        className="preview-thumbnail"
                      />
                      <p className="file-name">{uploadedFile.file.name}</p>
                    </div>
                  ) : (
                    <div className="file-preview-pdf">
                      <div className="pdf-icon-small">📄</div>
                      <p className="file-name">{uploadedFile.file.name}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="files-actions">
              <button
                className="add-more-button"
                onClick={() => fileInputRef.current?.click()}
              >
                + Daha Fazla Dosya Ekle
              </button>
            </div>

            {uploadState.error && (
              <div className="error-message">{uploadState.error}</div>
            )}

            {uploadState.isAnalyzing ? (
              <div className="analyzing-container">
                <div className="spinner"></div>
                <p className="analyzing-text">
                  {uploadState.files.length} dosya analiz ediliyor...
                </p>
              </div>
            ) : (
              <div className="action-buttons">
                {!uploadState.report && (
                  <button
                    className="analyze-button"
                    onClick={handleAnalyze}
                    disabled={uploadState.files.length === 0}
                  >
                    {uploadState.files.length} Dosyayı Analiz Et
                  </button>
                )}
                <button className="reset-button" onClick={handleReset}>
                  Yeni Sonuç Yükle
                </button>
              </div>
            )}

            {uploadState.report && (
              <AIReport report={uploadState.report} />
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default ImageUploadModal
