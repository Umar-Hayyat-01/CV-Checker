import { useRef, useState } from 'react'
import { UploadIcon } from '@/public/icons'
import Button from './Button'
import './FileDropzone.css'

export default function FileDropzone({ onFile, accept, hint }) {
  const inputRef = useRef(null)
  const [dragging, setDragging] = useState(false)

  const pickFirst = (files) => files[0] && onFile(files[0])

  const handleDrop = (event) => {
    event.preventDefault()
    setDragging(false)
    pickFirst(event.dataTransfer.files)
  }

  const handleChange = (event) => {
    pickFirst(event.target.files)
    event.target.value = ''
  }

  const handleDragOver = (event) => {
    event.preventDefault()
    setDragging(true)
  }

  return (
    <div className={`dropzone${dragging ? ' is-dragging' : ''}`} onDragOver={handleDragOver} onDragLeave={() => setDragging(false)} onDrop={handleDrop}>
      <UploadIcon size={32} />
      <p className="dropzone-title">Drop your CV document here</p>
      <p className="dropzone-hint">{hint}</p>
      <Button variant="secondary" onClick={() => inputRef.current.click()}>Browse files</Button>
      <input ref={inputRef} type="file" accept={accept} hidden onChange={handleChange} />
    </div>
  )
}
