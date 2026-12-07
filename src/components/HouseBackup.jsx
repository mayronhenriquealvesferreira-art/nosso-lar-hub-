import { useState } from 'react'
import { Archive, Download, Upload, ShieldCheck, AlertTriangle, CheckCircle2 } from 'lucide-react'

const APP_ID = 'nosso-lar-hub'
const VERSION = 1
const LAST_BACKUP_KEY = 'nosso-lar-hub:last-backup-date'
const fields = ['folders','accounts','careTasks','trips','wishes','christmas','shoppingList','budgets','city']
const defaults = { folders: [], accounts: [], careTasks: [], trips: [], wishes: [], christmas: [], shoppingList: { items: [], history: [] }, budgets: { generalLimit: 0, categoryLimits: {} }, city: '' }
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}` }
const countsFor = data => ({
  Pastas: data.folders.length,
  'Itens nas pastas': data.folders.reduce((sum, folder) => sum + (folder.items || []).length, 0),
  Contas: data.accounts.length,
  'Cuidados do Lar': data.careTasks.length,
  Viagens: data.trips.length,
  Desejos: data.wishes.length,
  'Pessoas no Natal': data.christmas.length,
  'Itens do mercado': data.shoppingList.items.length,
  'Limites por categoria': Object.keys(data.budgets.categoryLimits || {}).filter(key => Number(data.budgets.categoryLimits[key]) > 0).length,
  'Limite geral definido': Number(data.budgets.generalLimit) > 0 ? 'Sim' : 'Não',
  Cidade: data.city || 'Não definida',
})

export default function HouseBackup({ houseData = {}, onRestore }) {
  const [lastBackup, setLastBackup] = useState(() => { try { return window.localStorage.getItem(LAST_BACKUP_KEY) || '' } catch { return '' } })
  const [selectedBackup, setSelectedBackup] = useState(null)
  const [summary, setSummary] = useState(null)
  const [mode, setMode] = useState('merge')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const downloadBackup = () => {
    const data = Object.fromEntries(fields.map(field => [field, houseData[field] ?? defaults[field]]))
    data.shoppingList = {
      ...data.shoppingList,
      items: (data.shoppingList.items || []).map(({ addedByUid, ...item }) => item),
    }
    const payload = { app: APP_ID, version: VERSION, exportedAt: new Date().toISOString(), data }
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `nosso-lar-hub-backup-${today()}.json`
    document.body.appendChild(anchor)
    anchor.click()
    anchor.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    const date = today()
    setLastBackup(date)
    try { window.localStorage.setItem(LAST_BACKUP_KEY, date) } catch { /* backup downloaded successfully */ }
  }
  const readBackup = async event => {
    const file = event.target.files?.[0]
    setSelectedBackup(null)
    setSummary(null)
    setMessage('')
    if (!file) return
    try {
      const parsed = JSON.parse(await file.text())
      if (parsed?.app !== APP_ID || parsed?.version !== VERSION || !parsed.data || typeof parsed.data !== 'object' || Array.isArray(parsed.data)) throw new Error('Arquivo não reconhecido como backup válido do Nosso Lar Hub.')
      const source = parsed.data
      const valid = Array.isArray(source.folders) && Array.isArray(source.accounts) && typeof source.city === 'string' &&
        Array.isArray(source.careTasks) && Array.isArray(source.trips) && Array.isArray(source.wishes) &&
        Array.isArray(source.christmas) && source.shoppingList && Array.isArray(source.shoppingList.items) &&
        Array.isArray(source.shoppingList.history) && source.budgets && typeof source.budgets === 'object' &&
        source.budgets.categoryLimits && typeof source.budgets.categoryLimits === 'object' &&
        Number.isFinite(Number(source.budgets.generalLimit || 0)) && Object.values(source.budgets.categoryLimits).every(value => Number.isFinite(Number(value)) && Number(value) >= 0)
      if (!valid) throw new Error('O backup está incompleto ou contém dados em formato inválido.')
      const clean = Object.fromEntries(fields.map(field => [field, source[field]]))
      setSelectedBackup(clean)
      setSummary(countsFor(clean))
      setMode('merge')
    } catch (error) {
      setMessage(error.message || 'Não foi possível ler este arquivo.')
    }
    event.target.value = ''
  }
  const restore = async () => {
    if (!selectedBackup) return
    const question = mode === 'replace'
      ? 'SUBSTITUIR TODOS os dados atuais desta casa pelos dados do backup? Os dados atuais serão perdidos. Recomendamos baixar um backup antes de continuar.'
      : 'Mesclar os dados deste backup com os dados atuais da casa? Itens existentes serão preservados e itens novos serão adicionados.'
    if (!window.confirm(question)) return
    setBusy(true)
    setMessage('')
    try {
      await onRestore(selectedBackup, mode)
      setMessage(mode === 'replace' ? 'Backup restaurado: dados da casa substituídos.' : 'Backup restaurado: dados mesclados com sucesso.')
      setSelectedBackup(null)
      setSummary(null)
    } catch (error) {
      setMessage(error.message || 'Não foi possível restaurar o backup.')
    } finally {
      setBusy(false)
    }
  }
  const lastBackupLabel = lastBackup ? new Date(lastBackup+'T12:00:00').toLocaleDateString('pt-BR') : 'Nenhum backup neste aparelho'
  return <section className="glass-card space-y-4 p-5">
    <div className="flex items-center gap-3"><span className="rounded-xl bg-cyan/10 p-2.5 text-cyan"><Archive size={19}/></span><div><h3 className="font-semibold text-white">Backup da casa</h3><p className="text-xs text-slate-500">Guarde uma cópia dos dados desta casa em um arquivo JSON.</p></div></div>
    <button onClick={downloadBackup} className="primary-button"><Download size={16}/> Baixar backup</button>
    <p className="text-xs text-slate-500">Último backup baixado neste aparelho: {lastBackupLabel}</p>
    <div className="border-t border-white/[0.07] pt-4"><label className="field-label">Restaurar de um backup<input type="file" accept="application/json,.json" onChange={readBackup} className="field-input file:mr-3 file:rounded-lg file:border-0 file:bg-cyan/10 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-cyan"/></label></div>
    {summary && <div className="space-y-3 rounded-xl border border-cyan/15 bg-cyan/[0.035] p-4">
      <div className="flex items-center gap-2 text-cyan"><ShieldCheck size={17}/><h4 className="text-sm font-semibold">Resumo do backup selecionado</h4></div>
      <div className="grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">{Object.entries(summary).map(([label,count]) => <div key={label} className="rounded-lg bg-white/[0.035] p-2"><p className="text-slate-500">{label}</p><p className="mt-1 font-semibold text-white">{count}</p></div>)}</div>
      <fieldset className="space-y-2"><legend className="mb-2 text-xs font-semibold text-slate-300">Como deseja restaurar?</legend>
        <label className="flex cursor-pointer items-start gap-2 text-sm text-slate-300"><input type="radio" name="restore-mode" checked={mode==='merge'} onChange={() => setMode('merge')} className="mt-1 accent-cyan"/><span><b className="text-white">Mesclar com os dados atuais</b><span className="block text-xs text-slate-500">Opção padrão: preserva os dados existentes e acrescenta os itens do backup.</span></span></label>
        <label className="flex cursor-pointer items-start gap-2 text-sm text-slate-300"><input type="radio" name="restore-mode" checked={mode==='replace'} onChange={() => setMode('replace')} className="mt-1 accent-cyan"/><span><b className="text-white">Substituir tudo</b><span className="block text-xs text-rose-300">Substitui os dados atuais desta casa. Baixe um backup primeiro.</span></span></label>
      </fieldset>
      {mode==='replace' && <p className="flex items-start gap-2 text-xs text-amber-300"><AlertTriangle size={15} className="mt-0.5 shrink-0"/>A substituição não pode ser desfeita. Recomendamos baixar um backup dos dados atuais antes de continuar.</p>}
      <button disabled={busy} onClick={restore} className="primary-button w-full justify-center disabled:opacity-60"><Upload size={16}/>{busy ? 'Restaurando...' : 'Confirmar restauração'}</button>
    </div>}
    {message && <p role="status" className="flex items-center gap-2 text-xs text-slate-300">{message.includes('sucesso') || message.includes('substituídos') ? <CheckCircle2 size={15} className="text-emerald-400"/> : null}{message}</p>}
  </section>
}
