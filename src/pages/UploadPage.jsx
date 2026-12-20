import { useNavigate } from 'react-router-dom'
import { Alert, Button, Card, FileDropzone, PageHeader, ProgressBar } from '@/components/ui'
import { CheckIcon, CopyIcon, FileIcon, RefreshIcon, CloseIcon, GridIcon } from '@/public/icons'
import { ACCEPTED_TYPES, MAX_SIZE_MB, getFileType } from '@/modules/cvExtractor'
import { useCv } from '@/context/CvContext'
import { useCopy } from '@/hooks/useCopy'
import { formatFileSize } from '@/utils/format'
import './UploadPage.css'

function Preview({ file, url }) {
  const type = getFileType(file)
  if (type === 'pdf') return <iframe className="preview-pdf" src={url} title="Uploaded CV preview" />
  return null
}

export default function UploadPage() {
  const { file, fileName, previewUrl, text, method, status, progress, progressLabel, error, loadFile, removeFile } = useCv()
  const [copied, copy] = useCopy()
  const navigate = useNavigate()

  return (
    <>
      <PageHeader title="Upload your CV" description={`PDF, Word (DOCX) or TXT documents only, up to ${MAX_SIZE_MB} MB. Images and videos are not accepted.`} />
      {error && <Alert>{error}</Alert>}

      {!fileName && (
        <Card>
          <FileDropzone onFile={loadFile} accept={ACCEPTED_TYPES} hint="or choose a file from your device" />
        </Card>
      )}

      {fileName && (
        <Card
          title={fileName}
          actions={
            <>
              <Button variant="secondary" icon={RefreshIcon} onClick={removeFile}>Replace</Button>
              <Button variant="ghost" icon={CloseIcon} onClick={removeFile}>Remove</Button>
            </>
          }
        >
          <p className="upload-meta">
            <FileIcon size={16} />
            {file ? formatFileSize(file.size) : 'Saved CV text'}{method && ` - read with ${method}`}
          </p>
          {status === 'reading' && <ProgressBar value={progress} label={progressLabel || 'Reading file'} />}
          {status !== 'reading' && file && <Preview file={file} url={previewUrl} />}
        </Card>
      )}

      {status === 'done' && (
        <Card
          title="Extracted text"
          actions={
            <>
              <Button variant="secondary" icon={copied ? CheckIcon : CopyIcon} onClick={() => copy(text)}>{copied ? 'Copied' : 'Copy text'}</Button>
              <Button icon={GridIcon} onClick={() => navigate('/app/dashboard')}>View analysis</Button>
            </>
          }
        >
          <pre className="extracted-text">{text}</pre>
        </Card>
      )}
    </>
  )
}
