import { useEffect, useState } from 'react'
import { checkServer, type ServerState } from './api/health'

type DisplayState = ServerState | 'checking'

const LABELS: Record<DisplayState, string> = {
  checking: 'Checking server…',
  ok: 'Server: OK',
  unreachable: 'Server: not reachable',
}

function ServerStatus() {
  const [state, setState] = useState<DisplayState>('checking')

  useEffect(() => {
    let isCurrent = true
    checkServer().then((result) => {
      if (isCurrent) {
        setState(result)
      }
    })
    return () => {
      isCurrent = false
    }
  }, [])

  return <p>{LABELS[state]}</p>
}

export default ServerStatus
