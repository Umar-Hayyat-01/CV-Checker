import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui'
import { UploadIcon } from '@/public/icons'
import './LandingPage.css'

const CHECKS = [
  { title: 'ATS compatibility', text: 'See whether applicant tracking systems can read your sections, contact details and keywords.' },
  { title: 'Job match', text: 'Paste a job description and find which required skills your CV covers and which it misses.' },
  { title: 'Skill analysis', text: 'Every skill is listed with the line of your CV that proves it.' },
]

export default function LandingPage() {
  const navigate = useNavigate()
  return (
    <div className="landing">
      <section className="landing-hero">
        <h1>Find out how a hiring system reads your CV</h1>
        <p>Upload a CV and get an ATS score, a job match and a clear list of what to fix. Everything runs in your browser and your file never leaves your device.</p>
        <Button icon={UploadIcon} onClick={() => navigate('/app/upload')}>Upload your CV</Button>
      </section>
      <section className="landing-checks">
        {CHECKS.map((check) => (
          <div key={check.title} className="landing-check">
            <h2>{check.title}</h2>
            <p>{check.text}</p>
          </div>
        ))}
      </section>
    </div>
  )
}
