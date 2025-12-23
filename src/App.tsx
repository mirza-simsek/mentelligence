import { useState } from 'react'
import HomePage from './components/HomePage'
import ImageUploadModal from './components/ImageUploadModal'
import Profile from './components/Profile'
import { ImageUploadState } from './types'

function App() {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isProfileOpen, setIsProfileOpen] = useState(false)
  const [uploadState, setUploadState] = useState<ImageUploadState>({
    files: [],
    isAnalyzing: false,
    report: null,
    error: null,
  })

  const handleOpenModal = () => {
    setIsModalOpen(true)
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    // Modal kapandığında state'i temizle
    setUploadState({
      files: [],
      isAnalyzing: false,
      report: null,
      error: null,
    })
  }

  return (
    <div className="app">
      <HomePage onOpenModal={handleOpenModal} onOpenProfile={() => setIsProfileOpen(true)} />
      {isModalOpen && (
        <ImageUploadModal
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          uploadState={uploadState}
          setUploadState={setUploadState}
        />
      )}
      <Profile isOpen={isProfileOpen} onClose={() => setIsProfileOpen(false)} />
    </div>
  )
}

export default App

