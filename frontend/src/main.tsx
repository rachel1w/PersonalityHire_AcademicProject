import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'

/* design from prototype */
import '../../prototype/src/hub.css'
import '../../prototype/src/team.css'
import '../../prototype/src/screens.css'
import '../../prototype/src/styles.css'

/* base component */
import '../../prototype/src/art.jsx'
import '../../prototype/src/avatar.jsx'
import '../../prototype/src/emp.jsx'
import '../../prototype/src/employee.jsx'
import '../../prototype/src/feedback.jsx'
import '../../prototype/src/feedback.jsx'
import '../../prototype/src/manager.jsx'
import '../../prototype/src/mgr.jsx'
import '../../prototype/src/shared.jsx'
import '../../prototype/src/store.jsx'
import '../../prototype/src/ui.jsx'
import '../../prototype/src/viz.jsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
