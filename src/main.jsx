import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './components/gardeRetour.js' // avant le routeur : voir le fichier
import './components/installation.js' // écoute tôt la proposition d'installation du navigateur
import './components/nouvelleVersion.js' // recharge une fois si l'ancienne version réclame des fichiers disparus
import { demarrerMiseAJour } from './components/miseAJour.js'
import App from './App.jsx'
import './styles.css'
import './verre.css'
import initVerre from './verre.js'

initVerre()
demarrerMiseAJour()
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
