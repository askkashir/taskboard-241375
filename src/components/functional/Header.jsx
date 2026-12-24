import { useContext } from 'react'
import { ThemeContext } from '../../context/ThemeContext.jsx'
import Icon from './Icon.jsx'

function ThemeToggle({ onActivity }) {
  const { theme, toggle } = useContext(ThemeContext)
  const next = theme === 'light' ? 'dark' : 'light'
  const label = 'Switch to ' + next + ' mode'
  return (
    <button type="button" className="icon theme" title={label} aria-label={label}
      onClick={() => { toggle(); onActivity('theme', 'Switched to ' + next + ' mode') }}>
      <Icon name={next === 'dark' ? 'moon' : 'sun'} size={19} />
    </button>
  )
}

export default function Header({ onActivity }) {
  const date = new Date().toLocaleDateString('en-US', {
    weekday: 'short', month: 'short', day: 'numeric', year: 'numeric',
  })
  return (
    <header>
      <div className="wrap bar">
        <div className="brand">
          <svg width="35" height="35" viewBox="0 0 36 36" fill="none" aria-hidden="true">
            <rect width="36" height="36" rx="11" fill="#4558d6" />
            <path d="M5 25 15 9l5 8 3-4 8 12h-6.5L23 22l-3 4-5-8-4 7Z" fill="white" />
          </svg>
          Summit
        </div>
        <span className="workspace">Personal workspace</span>
        <span className="date"><Icon name="calendar" size={16} />{date}</span>
        <ThemeToggle onActivity={onActivity} />
        <span className="avatar" aria-label="Personal profile">KW</span>
      </div>
    </header>
  )
}
