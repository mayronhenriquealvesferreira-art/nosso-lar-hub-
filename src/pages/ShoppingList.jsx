import { useMemo, useState } from 'react'
import { useSharedData } from '../hooks/useSharedData'
import { useSharedDataContext } from '../context/SharedDataContext'
import { ShoppingCart, Plus, Check, Share2, Trash2, Package } from 'lucide-react'
import BottomSheet from '../components/BottomSheet'

const sections = ['Hortifruti', 'Padaria', 'Carnes', 'Limpeza', 'Outros']
const emptyList = { items: [], history: [] }
const makeId = () => globalThis.crypto?.randomUUID?.() || `item-${Date.now()}-${Math.random().toString(16).slice(2)}`

export default function ShoppingList() {
  const [list, setList] = useSharedData('nosso-lar-hub:shopping-list:v1', emptyList)
  const { user } = useSharedDataContext()
  const [formOpen, setFormOpen] = useState(false)
  const [name, setName] = useState('')
  const [quantity, setQuantity] = useState('')
  const [section, setSection] = useState('Outros')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const memberName = user?.displayName || user?.email || 'Membro da casa'
  const items = Array.isArray(list?.items) ? list.items : []
  const history = Array.isArray(list?.history) ? list.history : []
  const suggestions = useMemo(() => {
    const query = name.trim().toLocaleLowerCase('pt-BR')
    if (!query) return []
    return [...new Set(history)].filter(value => value.toLocaleLowerCase('pt-BR').includes(query)).slice(0, 5)
  }, [history, name])
  const closeForm = () => { setFormOpen(false); setError('') }
  const addItem = async event => {
    event.preventDefault()
    const clean = name.trim()
    if (!clean) return setError('Informe o nome do item para adicionar à lista.')
    const item = { id: makeId(), name: clean, quantity: quantity.trim(), section, addedBy: memberName, addedByUid: user?.uid || '', addedAt: new Date().toISOString(), picked: false, pickedBy: '', pickedAt: '' }
    setSaving(true); setError('')
    try {
      await setList(current => ({ items: [...(current?.items || []), item], history: [...new Set([...(current?.history || []), clean])] }))
      setName(''); setQuantity(''); setSection('Outros'); setMessage(''); closeForm()
    } catch (saveError) {
      setError(saveError.message || 'Não foi possível salvar o item no Firestore. Tente novamente.')
    } finally { setSaving(false) }
  }
  const toggleItem = item => setList(current => ({
    ...current,
    items: (current?.items || []).map(entry => entry.id !== item.id ? entry : {
      ...entry, picked: !entry.picked, pickedBy: !entry.picked ? memberName : '', pickedAt: !entry.picked ? new Date().toISOString() : '',
    }),
  }))
  const clearPicked = () => {
    const count = items.filter(item => item.picked).length
    if (!count || !window.confirm(`Remover ${count} ${count === 1 ? 'item pego' : 'itens pegos'} da lista?`)) return
    setList(current => ({ ...current, items: (current?.items || []).filter(item => !item.picked) }))
  }
  const shareList = async () => {
    const lines = ['Lista de compras — Refúgio Real', ...sections.flatMap(group => {
      const grouped = items.filter(item => !item.picked && (item.section || 'Outros') === group)
      return grouped.length ? ['', group, ...grouped.map(item => `• ${item.name}${item.quantity ? ' — ' + item.quantity : ''}`)] : []
    })]
    const text = lines.join('\n')
    if (!navigator.share) { setMessage('Este navegador não oferece compartilhamento.'); return }
    try { await navigator.share({ title: 'Lista de compras', text }) } catch (error) { if (error.name !== 'AbortError') setMessage('Não foi possível compartilhar a lista.') }
  }
  const activeCount = items.filter(item => !item.picked).length
  return <div className="space-y-5">
    <section className="glass-card flex flex-wrap items-center justify-between gap-3 p-4 sm:p-5">
      <div className="flex items-center gap-3"><span className="rounded-xl bg-cyan/10 p-2.5 text-cyan"><ShoppingCart size={20}/></span><div><h3 className="font-semibold text-white">Lista do mercado</h3><p className="text-xs text-slate-500">Adicione o que está faltando em casa.</p></div></div>
      <button onClick={()=>{setName('');setQuantity('');setSection('Outros');setError('');setFormOpen(true)}} className="primary-button"><Plus size={16}/> Adicionar item</button>
    </section>
    {formOpen && <BottomSheet title="Adicionar item" onClose={closeForm} onSubmit={addItem} submitLabel={saving?"Salvando...":"Salvar item"} submitDisabled={saving}><div className="space-y-3"><label className="field-label">Nome do item<input autoFocus className="field-input" value={name} onChange={event=>setName(event.target.value)} placeholder="Ex.: Arroz" list="shopping-item-suggestions" autoComplete="off"/></label><datalist id="shopping-item-suggestions">{suggestions.map(value=><option key={value} value={value}/>)}</datalist>{suggestions.length>0&&<div className="flex flex-wrap gap-2">{suggestions.map(value=><button type="button" key={value} onClick={()=>setName(value)} className="rounded-full border border-cyan/20 bg-cyan/[0.05] px-3 py-1.5 text-xs text-cyan">{value}</button>)}</div>}<label className="field-label">Quantidade <span className="font-normal text-slate-500">(opcional)</span><input className="field-input" value={quantity} onChange={event=>setQuantity(event.target.value)} placeholder="Ex.: 2 pacotes"/></label><label className="field-label">Seção<select className="field-input" value={section} onChange={event=>setSection(event.target.value)}>{sections.map(value=><option key={value}>{value}</option>)}</select></label>{error&&<p role="alert" className="rounded-lg bg-rose-400/10 p-3 text-sm text-rose-300">{error}</p>}</div></BottomSheet>}
    <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="section-kicker">Compras compartilhadas</p><h3 className="text-lg font-bold text-white">Itens <span className="text-sm font-medium text-slate-500">({activeCount} pendentes)</span></h3></div><div className="flex flex-wrap gap-2"><button onClick={shareList} disabled={!activeCount} className="secondary-button !px-3 !py-2"><Share2 size={15}/> Compartilhar lista</button><button onClick={clearPicked} disabled={!items.some(item=>item.picked)} className="secondary-button !px-3 !py-2"><Trash2 size={15}/> Limpar itens pegos</button></div></div>
    {sections.map(group=>{const grouped=items.filter(item=>!item.picked&&(item.section||'Outros')===group);return grouped.length?<section key={group} className="space-y-2"><h4 className="text-xs font-bold uppercase tracking-wider text-cyan">{group}</h4><div className="space-y-2">{grouped.map(item=><button key={item.id} onClick={()=>toggleItem(item)} className="glass-card flex w-full items-center gap-3 p-3 text-left transition hover:border-cyan/30"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-white/20 text-transparent"><Check size={14}/></span><span className="min-w-0 flex-1"><span className="block font-medium text-white">{item.name}{item.quantity?<span className="ml-2 text-xs text-slate-400">· {item.quantity}</span>:null}</span><span className="mt-1 block text-[11px] text-slate-500">Adicionado por {item.addedBy||'Membro da casa'}</span></span></button>)}</div></section>:null})}
    {items.some(item=>item.picked)&&<section className="space-y-2 pt-2"><h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Pegos ({items.filter(item=>item.picked).length})</h4><div className="space-y-2">{items.filter(item=>item.picked).map(item=><button key={item.id} onClick={()=>toggleItem(item)} className="glass-card flex w-full items-center gap-3 p-3 text-left opacity-70"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-400/15 text-emerald-300"><Check size={14}/></span><span className="min-w-0 flex-1"><span className="block font-medium text-slate-400 line-through">{item.name}{item.quantity?' · '+item.quantity:''}</span><span className="mt-1 block text-[11px] text-slate-500">Adicionado por {item.addedBy||'Membro'} · Pegou: {item.pickedBy||'—'}</span></span></button>)}</div></section>}
    {!items.length&&<div className="glass-card p-10 text-center text-sm text-slate-500"><Package size={28} className="mx-auto mb-3 text-cyan"/>Sua lista está vazia. Adicione o primeiro item.</div>}
    {message&&<p role="status" className="text-xs text-amber-300">{message}</p>}
  </div>
}
