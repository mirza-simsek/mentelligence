import { AIReport } from '../types'
import './AIReport.css'

interface AIReportProps {
  report: AIReport
}

const AIReportComponent = ({ report }: AIReportProps) => {
  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('tr-TR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date)
  }

  return (
    <div className="ai-report">
      <div className="ai-report-header">
        <h3 className="ai-report-title">{report.description}</h3>
        <span className="ai-report-date">{formatDate(report.timestamp)}</span>
      </div>
      <div className="ai-report-content">
        <div className="ai-report-analysis">
          {report.analysis.split('\n').map((line, index) => {
            // Boş satırları işle
            if (line.trim() === '') {
              return <br key={index} />
            }
            
            // Başlıkları tespit et (emoji ile başlayan veya büyük harflerle yazılan)
            const isHeading = line.match(/^[📊📚🎯✅⚠️💡📅🎯💪🔸]/) || 
                             (line.length < 50 && line === line.toUpperCase() && line.length > 3)
            
            if (isHeading) {
              return (
                <h4 key={index} className="ai-report-heading">
                  {line}
                </h4>
              )
            }
            
            // Liste öğelerini tespit et
            if (line.trim().startsWith('-') || line.trim().startsWith('•') || line.trim().match(/^\d+\./)) {
              return (
                <div key={index} className="ai-report-list-item">
                  {line}
                </div>
              )
            }
            
            // Normal paragraf
            return (
              <p key={index} className="ai-report-paragraph">
                {line}
              </p>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default AIReportComponent

