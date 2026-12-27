import { createRoot } from 'react-dom/client'
import '@fontsource-variable/nunito'
import '@fontsource/press-start-2p/latin-400.css'
import './ui/styles.css'
import App from './App'
import { useGameStore } from './platform'

createRoot(document.getElementById('root')!).render(<App />)
void useGameStore.getState().initialize().catch(console.error)
