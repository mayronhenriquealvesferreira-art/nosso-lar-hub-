import { useEffect, useMemo, useState } from 'react'
import { ChartPie, ChevronLeft, ChevronRight, Wallet, Save } from 'lucide-react'
import { useSharedData } from '../hooks/useSharedData'
import { formatCurrency } from '../utils/currency'
import { buildBudgetSummary } from '../utils/budget'

const currentMonth = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}` }
const shiftMonth = (month, offset) => { const [year, value] = month.split('-').map(Number); const d = new Date(year, value - 1 + offset, 1); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}` }
const monthLabel = month => new Date(month+'-02T12:00:00').toLocaleDateString('pt-BR',{month:'long',year:'numeric'})
const defaults = { generalLimit: 0, categoryLimits: {} }

export default function Budget() {
  const [folders] = useSharedData('nosso-lar-hub:folders:v1', [])
  const [accounts] = useSharedData('nosso-lar-hub:accounts:v1', [])
  const [budgets, setBudgets] = useSharedData('nosso-lar-hub:budgets:v1', defaults)
  const [month, setMonth] = useState(currentMonth)
  const [draft, setDraft] = useState(defaults)
  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  useEffect(() => setDraft({ generalLimit: budgets.generalLimit || 0, categoryLimits: { ...(budgets.categoryLimits || {}) } }), [budgets])
  const summary = useMemo(() => buildBudgetSummary(folders, accounts, budgets, month), [folders, accounts, budgets, month])
  const updateLimit = (id, value) => setDraft(current => ({ ...current, categoryLimits: { ...current.categoryLimits, [id]: value } }))
  const save = async () => {
    setSaving(true); setSaveError(''); setSaved(false)
    try {
      await setBudgets({ generalLimit: Math.max(0, Number(draft.generalLimit || 0)), categoryLimits: Object.fromEntries(Object.entries(draft.categoryLimits || {}).map(([key, value]) => [key, Math.max(0, Number(value || 0))])) })
      setSaved(true); window.setTimeout(() => setSaved(false), 2500)
    } catch (error) { setSaveError(error.message || 'Não foi possível salvar o orçamento no Firestore. Tente novamente.') }
    finally { setSaving(false) }
  }
  const barColor = percent => percent > 100 ? 'bg-rose-500' : percent > 70 ? 'bg-amber-400' : 'bg-emerald-400'
  return <div className="space-y-5">
    <section className="glass-card flex flex-wrap items-center justify-between gap-3 p-4"><div><p className="section-kicker">Acompanhamento mensal</p><h3 className="text-lg font-bold text-white">Orçamento do mês</h3></div><div className="flex items-center gap-2"><button onClick={() => setMonth(value => shiftMonth(value,-1))} className="icon-button" aria-label="Mês anterior"><ChevronLeft size={19}/></button><span className="min-w-36 text-center text-sm font-semibold capitalize text-white">{monthLabel(month)}</span><button onClick={() => setMonth(value => shiftMonth(value,1))} className="icon-button" aria-label="Próximo mês"><ChevronRight size={19}/></button></div></section>
    <section className="glass-card space-y-4 p-5"><div className="flex items-center gap-3"><span className="rounded-xl bg-cyan/10 p-2.5 text-cyan"><Wallet size={19}/></span><div><h4 className="font-semibold text-white">Limite geral</h4><p className="text-xs text-slate-500">Opcional · vale para todos os meses.</p></div></div><label className="field-label">Limite mensal total (R$)<input className="field-input" type="number" min="0" step="0.01" value={draft.generalLimit} onChange={event => setDraft(current => ({ ...current, generalLimit: event.target.value }))} placeholder="Ex.: 3000"/></label><div className="flex items-center justify-between gap-3 border-t border-white/[0.06] pt-3"><div><p className="text-xs text-slate-500">Gasto neste mês</p><p className="text-xl font-bold text-white">{formatCurrency(summary.totalSpent)}</p></div>{summary.generalLimit > 0 && <p className={summary.generalPercent > 100 ? 'text-sm font-semibold text-rose-300' : 'text-sm text-slate-400'}>{summary.generalPercent.toFixed(0)}% do limite</p>}</div>{summary.generalLimit > 0 && <div className="h-3 overflow-hidden rounded-full bg-white/10"><div className={barColor(summary.generalPercent)+' h-full rounded-full'} style={{ width: Math.min(100,summary.generalPercent)+'%' }}/></div>}</section>
    <section className="space-y-3"><div><p className="section-kicker">Limites por categoria</p><h3 className="text-lg font-bold text-white">Defina quanto pretende gastar</h3></div>{summary.categories.map(category => <article key={category.id} className="glass-card space-y-3 p-4"><div className="flex flex-wrap items-center justify-between gap-2"><h4 className="font-semibold text-white">{category.name}</h4><span className="text-sm font-semibold text-cyan">{formatCurrency(category.spent)} gastos</span></div><label className="field-label">Limite mensal (R$)<input className="field-input" type="number" min="0" step="0.01" value={draft.categoryLimits?.[category.id] ?? ''} onChange={event => updateLimit(category.id,event.target.value)} placeholder="Sem limite definido"/></label>{category.limit > 0 ? <><div className="h-2.5 overflow-hidden rounded-full bg-white/10"><div className={barColor(category.percent)+' h-full rounded-full'} style={{ width: Math.min(100,category.percent)+'%' }}/></div><div className="flex flex-wrap justify-between gap-2 text-xs"><span className={category.percent > 100 ? 'text-rose-300' : category.percent > 70 ? 'text-amber-300' : 'text-emerald-300'}>{category.percent.toFixed(0)}% utilizado</span><span className="text-slate-400">{category.percent > 100 ? 'Ultrapassou '+formatCurrency(category.spent-category.limit) : 'Restam '+formatCurrency(category.limit-category.spent)}</span></div></> : <p className="text-xs text-slate-500">Defina um limite para acompanhar esta categoria.</p>}</article>)}</section>
    <button onClick={save} disabled={saving} className="primary-button w-full justify-center disabled:opacity-50"><Save size={16}/>{saving ? 'Salvando...' : saved ? 'Limites salvos' : 'Salvar limites'}</button>{saveError&&<p role="alert" className="rounded-lg bg-rose-400/10 p-3 text-sm text-rose-300">{saveError}</p>}
    <p className="text-xs leading-5 text-slate-500">Os gastos são calculados pelas compras marcadas como compradas e pelas contas pagas no mês, considerando a data local da compra ou do pagamento. Viagens, Natal e Desejos ficam disponíveis como categorias para seus limites; só entram no total quando houver lançamentos financeiros registrados nessas categorias.</p>
  </div>
}
