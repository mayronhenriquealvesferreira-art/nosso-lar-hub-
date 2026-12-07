import { useState } from 'react'
import { Plus, FolderPlus, Pencil, Trash2, ShoppingBasket, House, CarFront, Gift, UserRound, Folder } from 'lucide-react'
import FolderCard from '../components/FolderCard'
import BottomSheet from '../components/BottomSheet'
const iconOptions = [{id:'shopping',label:'Compras',Icon:ShoppingBasket},{id:'house',label:'Casa',Icon:House},{id:'car',label:'Carro',Icon:CarFront},{id:'gift',label:'Presentes',Icon:Gift},{id:'user',label:'Pessoal',Icon:UserRound},{id:'folder',label:'Geral',Icon:Folder}]
export default function Folders({ folders, onCreate, onRename, onDelete, onOpen, onMarkAllBought }) {
  const [name,setName] = useState('')
  const [icon,setIcon] = useState('folder')
  const [showForm,setShowForm] = useState(false)
  const [error,setError] = useState('')
  const [saving,setSaving] = useState(false)
  const close = () => { setShowForm(false); setError('') }
  const submit = async event => {
    event.preventDefault()
    const clean = name.trim()
    if (!clean) return setError('Digite um nome para a pasta.')
    if (folders.some(folder => folder.name.toLowerCase() === clean.toLowerCase())) return setError('Já existe uma pasta com esse nome.')
    setSaving(true); setError('')
    try { await onCreate(clean,icon); setName(''); setIcon('folder'); close() }
    catch (saveError) { setError(saveError.message || 'Não foi possível salvar a pasta no Firestore. Tente novamente.') }
    finally { setSaving(false) }
  }
  return <div className="space-y-6">
    <div className="flex items-end justify-between gap-3"><div><p className="section-kicker">Tudo no seu lugar</p><h2 className="section-title">Pastas da casa</h2><p className="mt-1 text-sm text-slate-500">Separe compras, planos e responsabilidades.</p></div><button onClick={()=>setShowForm(true)} className="primary-button shrink-0"><Plus size={17}/> Nova pasta</button></div>
    {showForm && <BottomSheet title="Criar pasta" onClose={close} onSubmit={submit} submitLabel={saving?"Salvando...":"Salvar pasta"} submitDisabled={saving}><div className="space-y-4"><div className="flex items-center gap-2 text-white"><FolderPlus size={19} className="text-cyan"/><h3 className="font-semibold">Nova pasta</h3></div><label className="field-label">Nome da pasta<input autoFocus value={name} onChange={event=>setName(event.target.value)} placeholder="Nome da pasta" className="field-input"/></label><div><p className="field-label mb-2">Escolha um ícone</p><div className="flex flex-wrap gap-2">{iconOptions.map(({id,label,Icon})=><button type="button" key={id} onClick={()=>setIcon(id)} className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs transition ${icon===id?'border-cyan/50 bg-cyan/10 text-cyan':'border-white/10 text-slate-400 hover:border-white/20'}`}><Icon size={16}/>{label}</button>)}</div></div>{error&&<p role="alert" className="text-sm text-rose-400">{error}</p>}</div></BottomSheet>}
    {folders.length ? <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{folders.map(folder=><div key={folder.id} className="relative"><FolderCard folder={folder} onClick={()=>onOpen(folder.id)} onMarkAllBought={onMarkAllBought}/><div className="absolute right-14 top-5 flex gap-1"><button title="Renomear pasta" onClick={()=>{const next=window.prompt('Novo nome da pasta:',folder.name)?.trim();if(next)onRename(folder.id,next)}} className="icon-button"><Pencil size={14}/></button><button title="Excluir pasta" onClick={()=>window.confirm(`Excluir a pasta "${folder.name}" e todos os seus itens?`)&&onDelete(folder.id)} className="icon-button hover:!text-rose-400"><Trash2 size={14}/></button></div></div>)}</div> : <div className="glass-card p-10 text-center text-sm text-slate-500">Nenhuma pasta por aqui ainda.</div>}
  </div>
}