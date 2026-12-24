import { useContext } from 'react'
import { ThemeContext } from '../../context/ThemeContext.jsx'
import CardWrapper from './CardWrapper.jsx'

// Original inline landscape. The sky, distant peaks and foreground change with the theme.
function Mountains() {
  const { theme } = useContext(ThemeContext)
  const night = theme === 'dark'
  const trees = [[44,187,0.61],[65,191,0.83],[101,189,0.5],[168,185,0.48],
    [388,184,0.69],[416,179,0.45],[465,168,0.68],[536,161,0.75],[561,156,1.04],
    [593,148,0.75],[625,157,1.6],[655,157,1.08],[680,166,1.35]]
  return (
    <svg aria-hidden="true" className="mountains" viewBox="0 0 680 190" preserveAspectRatio="xMaxYMax slice">
      <defs>
        <path id="pine" d="M0 0v-8h-16l9-13h-6l9-15h-5l9-20 9 20H5l9 15H8l9 13H2v8Z" />
      </defs>
      <circle cx="493" cy="70" r="46" fill={night ? '#c7d5ff' : '#ffce86'} />
      {night && <circle cx="477" cy="55" r="40" fill="var(--sky)" />}
      <path fill="var(--mist)" d="M105 69q0-5 24-6 12-22 32-4 19-6 24 3 31 2 30 7ZM537 57q0-5 21-5 10-18 23-4 23-4 23 3 27 0 32 6Z"/>
      <path fill="var(--far)" d="m0 167 98-46 26 6 79-37 13 4 49-29 70 43 70-26 27 10 34-23 82 44 55-49 15 7 62-38v157H0Z"/>
      <path fill="var(--mid)" d="m37 190 144-70 44 8 126-83 30 15 24 19 86 49 125-49 64 20v91Z"/>
      <path fill="var(--snow)" d="m276 94 75-49 30 15 24 19 23 13-44-11-17-11-14 9-8-15-33 25 4-9Z"/>
      <path stroke="var(--front)" strokeWidth="2" d="M351 47V16"/>
      <path fill="#f2674b" d="M352 16q9-2 14 1t15-1l-5 7 5 5q-7 3-15 0-7-2-14 0Z"/>
      <path fill="var(--ridge)" d="M0 151q104-66 194-23t162 16q47-17 110-17t214-49v112H0Z"/>
      <path fill="var(--near)" d="M0 190v-58q101-15 195 14t201 15q84-30 151-30 67 1 133-28v87Z"/>
      <path fill="var(--front)" d="M296 190q74-1 158-28t132-17q52 4 94-14v59ZM0 190v-42q111 9 206 42Z"/>
      <g fill="var(--front)">
        {trees.map(([x,y,scale]) => (
          <use key={x} href="#pine" transform={'translate('+x+' '+y+') scale('+scale+')'} />
        ))}
      </g>
      <path d="M235 36q6-1 9 4 2-6 9-7m-42 14q5 0 7 4 1-5 7-6m44-24q4 0 7 4 1-5 7-6"
        fill="none" stroke="var(--ridge)" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

export default function MetricsSummary({ stats }) {
  const { completed, total, percent, pending } = stats
  return (
    <CardWrapper className="summary" headingId="overview">
      <Mountains />
      <div className="progress">
        <h1 id="overview">Task overview</h1>
        <p>{total === 0 ? 'Add a task to get started.' :
          pending === 0 ? 'All tasks complete. Enjoy the view!' :
          <><b>{completed} of {total}</b> tasks complete · {pending} pending</>}</p>
        <div className="track-row">
          <div role="progressbar" aria-label="Tasks completed" aria-valuenow={percent}
            aria-valuemin="0" aria-valuemax="100" className="track">
            <div style={{ width: percent + '%' }} />
          </div>
          <strong>{percent}%</strong>
        </div>
      </div>
    </CardWrapper>
  )
}
