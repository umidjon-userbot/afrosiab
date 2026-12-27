import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'

// load the pinyin face early so wall labels drawn on canvas use it too
try { void document.fonts?.load('400 20px Pinyin').catch(() => {}) } catch { /* old browsers */ }
createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)

if(import.meta.env.PROD&&'serviceWorker' in navigator&&location.protocol!=='file:'){
 window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}))
}
