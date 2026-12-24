import { Component } from 'react'
import CardWrapper from '../functional/CardWrapper.jsx'
import Icon from '../functional/Icon.jsx'
import { isLog, keys, logLimit, validList } from '../../model.js'
import { readStored, writeStored } from '../../storage.js'

export default class ActivityLogger extends Component {
  constructor(props) {
    super(props)
    this.state = { entries: [], toast: null, expanded: false, saved: true }
    this.timer = null
  }

  componentDidMount() {
    const entries = readStored(keys.history, [], value => validList(value, isLog))
    this.setState({ entries: entries.slice(0, logLimit) })
  }

  componentDidUpdate(previousProps) {
    const event = this.props.event
    // State-only updates, including hydration and toast dismissal, must not log again.
    if (!event || previousProps.event?.id === event.id) return
    const entries = [event, ...this.state.entries].slice(0, logLimit)
    const saved = writeStored(keys.history, entries)
    this.setState({ entries, saved, toast: event })
    clearTimeout(this.timer)
    this.timer = setTimeout(() => this.setState({ toast: null }), 2600)
  }

  componentWillUnmount() {
    clearTimeout(this.timer)
  }

  render() {
    const { entries, expanded, toast, saved } = this.state
    const visible = expanded ? entries : entries.slice(0, 4)
    return (
      <CardWrapper className="activity" headingId="activity-title">
        <div className="activity-top">
          <h2 id="activity-title"><Icon name="history" size={20} />Activity</h2>
          {entries.length > 4 && (
            <button type="button" className="link" aria-expanded={expanded}
              onClick={() => this.setState(state => ({ expanded: !state.expanded }))}>
              {expanded ? 'Show less' : 'View all (' + entries.length + ')'}
            </button>
          )}
        </div>
        {!saved && <p role="alert" className="error">Activity could not be saved on this device.</p>}
        {entries.length ? (
          <ol className="history">
            {visible.map(entry => {
              const date = new Date(entry.time)
              return (
                <li key={entry.id}>
                  <span className={'symbol ' + entry.kind}><Icon name={entry.kind} size={14} /></span>
                  <div>
                    <p>{entry.text}</p>
                    <time dateTime={date.toISOString()}>{date.toLocaleString('en-US', {
                      day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit',
                    })}</time>
                  </div>
                </li>
              )
            })}
          </ol>
        ) : (
          <p className="quiet">Your task changes and filter selections will appear here.</p>
        )}
        <div role="status" aria-live="polite" aria-atomic="true">
          {toast && <div className="toast" key={toast.id}><Icon name={toast.kind} />{toast.text}</div>}
        </div>
      </CardWrapper>
    )
  }
}
