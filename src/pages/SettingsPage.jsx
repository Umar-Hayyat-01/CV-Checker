import { Alert, Button, Card, Input, PageHeader, Toggle } from '@/components/ui'
import { useTheme } from '@/context/ThemeContext'
import { useCv } from '@/context/CvContext'
import { useStoredState } from '@/hooks/useStoredState'
import { clearStorage } from '@/modules/storage'

export default function SettingsPage() {
  const { theme, toggleTheme } = useTheme()
  const { removeFile } = useCv()
  const [apiKey, setApiKey] = useStoredState('cv-ai-key', '')
  const [useAi, setUseAi] = useStoredState('cv-ai-enabled', false)

  const clearData = () => {
    removeFile()
    clearStorage()
    window.location.reload()
  }

  return (
    <>
      <PageHeader title="Settings" description="Appearance, optional AI opinion and saved data." />
      <div className="stack">
        <Card title="Appearance">
          <Toggle label="Dark theme" checked={theme === 'dark'} onChange={toggleTheme} />
        </Card>
        <Card title="AI second opinion (optional)">
          <div className="stack">
            <Alert tone="info">All scores work without this. If you turn it on, your CV text is sent to OpenRouter. The key is stored in this browser only, so use a free key with a spending limit and never share this device profile.</Alert>
            <Toggle label="Show AI second opinion on the Final Decision page" checked={useAi} onChange={(e) => setUseAi(e.target.checked)} />
            <Input label="OpenRouter API key" type="password" value={apiKey} onChange={(e) => setApiKey(e.target.value)} placeholder="sk-or-..." autoComplete="off" />
          </div>
        </Card>
        <Card title="Saved data" actions={<Button variant="secondary" onClick={clearData}>Clear saved data</Button>}>
          <p>Removes the current CV, history, job description, API key and settings stored in this browser.</p>
        </Card>
      </div>
    </>
  )
}
