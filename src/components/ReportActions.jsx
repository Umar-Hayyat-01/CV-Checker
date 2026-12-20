import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui'
import { CheckIcon, CopyIcon, DownloadIcon, RefreshIcon, UploadIcon } from '@/public/icons'
import { useAnalysis } from '@/context/AnalysisContext'
import { useCv } from '@/context/CvContext'
import { useCopy } from '@/hooks/useCopy'
import { buildSummaryText, downloadReport } from '@/modules/reportGenerator'

export default function ReportActions() {
  const { result, fileName, reanalyze } = useAnalysis()
  const { removeFile } = useCv()
  const navigate = useNavigate()
  const [copied, copy] = useCopy()
  const [busy, setBusy] = useState(false)

  const download = async () => {
    setBusy(true)
    try {
      await downloadReport(result, fileName)
    } finally {
      setBusy(false)
    }
  }

  const replace = () => {
    removeFile()
    navigate('/app/upload')
  }

  return (
    <div className="report-actions">
      <Button icon={DownloadIcon} onClick={download} disabled={busy}>{busy ? 'Creating PDF' : 'Download PDF'}</Button>
      <Button variant="secondary" icon={copied ? CheckIcon : CopyIcon} onClick={() => copy(buildSummaryText(result, fileName))}>{copied ? 'Copied' : 'Copy results'}</Button>
      <Button variant="secondary" icon={RefreshIcon} onClick={reanalyze}>Reanalyze</Button>
      <Button variant="ghost" icon={UploadIcon} onClick={replace}>Replace CV</Button>
    </div>
  )
}
