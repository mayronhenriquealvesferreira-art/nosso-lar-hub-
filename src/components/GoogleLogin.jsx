import { useState } from 'react'
import { signInWithPopup, signInWithRedirect } from 'firebase/auth'
import { LogIn } from 'lucide-react'
import { auth, googleProvider } from '../firebase'

export default function GoogleLogin() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const login = async () => {
    setLoading(true)
    setError('')
    try {
      await signInWithPopup(auth, googleProvider)
    } catch (popupError) {
      const fallback = ['auth/popup-blocked','auth/popup-closed-by-user','auth/cancelled-popup-request','auth/operation-not-supported-in-this-environment']
      if (fallback.includes(popupError.code) || /mobile|android|iphone|ipad/i.test(navigator.userAgent)) {
        try { await signInWithRedirect(auth, googleProvider); return }
        catch (redirectError) {
          console.error('Falha no login com redirecionamento:', redirectError)
          setError('Não foi possível entrar com o Google. Confira a configuração do Firebase e tente novamente.')
        }
      } else {
        console.error('Falha no login com Google:', popupError)
        setError('Não foi possível entrar com o Google. Confira a configuração do Firebase e tente novamente.')
      }
    } finally { setLoading(false) }
  }
  return <main className="flex min-h-screen items-center justify-center bg-[#07111f] px-5 py-10 text-slate-100"><section className="glass-card w-full max-w-md p-7 text-center sm:p-9"><img src="/logo.svg" alt="Nosso Lar Hub" className="mx-auto mb-6 h-32 w-32 object-contain sm:h-40 sm:w-40" onError={event=>{event.currentTarget.src="/logo.png"}}/><p className="section-kicker">PLANEJAR · CUIDAR · REALIZAR</p><h1 className="mt-2 text-2xl font-extrabold text-white">Nosso Lar <span className="text-cyan">Hub</span></h1><p className="mt-3 text-sm leading-6 text-slate-400">Entre com sua conta Google para compartilhar a organização da casa em tempo real.</p><button onClick={login} disabled={loading} className="primary-button mt-7 w-full justify-center disabled:cursor-wait disabled:opacity-60"><LogIn size={17}/>{loading?'Conectando...':'Entrar com Google'}</button>{error&&<p role="alert" className="mt-4 text-sm text-rose-400">{error}</p>}</section></main>
}
