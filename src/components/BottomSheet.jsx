import { useEffect } from 'react'
import { X, Save } from 'lucide-react'

export default function BottomSheet({ title, eyebrow = 'Novo registro', onClose, onSubmit, submitLabel = 'Salvar', children, submitDisabled = false }) {
  useEffect(() => {
    const handleKey = event => { if (event.key === 'Escape') onClose() }
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    document.body.classList.add('bottom-sheet-open')
    window.addEventListener('keydown', handleKey)
    return () => {
      document.body.style.overflow = previous
      document.body.classList.remove('bottom-sheet-open')
      window.removeEventListener('keydown', handleKey)
    }
  }, [onClose])

  return <div className="bottom-sheet-overlay fixed inset-0 z-[90] flex items-end justify-center bg-black/75 px-0 pt-0 pb-[calc(4.5rem+env(safe-area-inset-bottom))] backdrop-blur-sm sm:items-center sm:p-4" onMouseDown={event => event.target === event.currentTarget && onClose()}>
    <section role="dialog" aria-modal="true" aria-label={title} className="flex max-h-[calc(100dvh-4.5rem-env(safe-area-inset-bottom))] w-full max-w-lg min-h-0 flex-col overflow-hidden rounded-t-[28px] border border-white/10 bg-[#101e31] shadow-2xl sm:max-h-[90vh] sm:rounded-[28px]">
      <header className="flex shrink-0 items-center justify-between gap-4 border-b border-white/[0.07] px-5 py-4 sm:px-6">
        <div className="min-w-0"><p className="text-[10px] font-semibold uppercase tracking-[.18em] text-cyan">{eyebrow}</p><h2 className="mt-1 truncate text-lg font-bold text-white">{title}</h2></div>
        <button type="button" onClick={onClose} aria-label="Fechar painel" className="icon-button h-10 w-10 shrink-0"><X size={18}/></button>
      </header>
      <form onSubmit={onSubmit} className="flex min-h-0 flex-1 flex-col">
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4 sm:px-6" style={{ paddingBottom: '1rem', WebkitOverflowScrolling: 'touch' }}>
          {children}
        </div>
        <footer className="relative z-20 flex shrink-0 gap-3 border-t border-white/10 bg-[#101e31] px-5 pt-3 sm:px-6" style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 12px)' }}>
          <button type="button" onClick={onClose} className="secondary-button min-h-11 flex-1">Cancelar</button>
          <button type="submit" disabled={submitDisabled} className="primary-button min-h-11 flex-1 disabled:cursor-not-allowed disabled:opacity-50"><Save size={16}/>{submitLabel}</button>
        </footer>
      </form>
    </section>
  </div>
}
