import { useEffect, useMemo, useState } from 'react'
import { Sparkles } from 'lucide-react'
import { LayoutDashboard, Folder, Wallet, ClipboardList, Plane, Heart, Gift, History as HistoryIcon, Settings as SettingsIcon } from 'lucide-react'
import BottomNavigation from './components/BottomNavigation'
import Dashboard from './pages/Dashboard'
import Folders from './pages/Folders'
import FolderDetails from './pages/FolderDetails'
import Accounts from './pages/Accounts'
import CareTasks from './pages/CareTasks'
import Trips from './pages/Trips'
import Wishlist from './pages/Wishlist'
import Christmas from './pages/Christmas'
import History from './pages/History'
import Settings from './pages/Settings'
import GoogleLogin from './components/GoogleLogin'
import { useSharedData } from './hooks/useSharedData'
import { useSharedDataContext } from './context/SharedDataContext'

const createId=()=>globalThis.crypto?.randomUUID?.()||`id-${Date.now()}-${Math.random().toString(16).slice(2)}`
const desktopTabs=[{id:'dashboard',label:'Painel',Icon:LayoutDashboard},{id:'folders',label:'Pastas',Icon:Folder},{id:'accounts',label:'Contas',Icon:Wallet},{id:'care',label:'Cuidados',Icon:ClipboardList},{id:'trips',label:'Viagens',Icon:Plane},{id:'wishes',label:'Desejos',Icon:Heart},{id:'christmas',label:'Natal',Icon:Gift},{id:'history',label:'Histórico',Icon:HistoryIcon},{id:'settings',label:'Ajustes',Icon:SettingsIcon}]
const initialFolders=[
 {id:'compras-casa',name:'Compras de Casa',icon:'shopping',items:[]},
 {id:'reforma-casa',name:'Reforma da Casa',icon:'house',items:[]},
 {id:'manutencao-carro',name:'Manutenção do Carro',icon:'car',items:[]},
 {id:'presentes-natal',name:'Presentes de Natal',icon:'gift',items:[]},
 {id:'pessoal',name:'Pessoal',icon:'user',items:[]},
]
export default function App() {
 const {user,authReady,dataReady,error,logout,importLocalData,hasRemoteData,hasLocalData}=useSharedDataContext()
 const [folders,setFolders]=useSharedData('nosso-lar-hub:folders:v1',initialFolders)
 const [accounts,setAccounts]=useSharedData('nosso-lar-hub:accounts:v1',[])
 const [city,setCity]=useSharedData('nosso-lar-hub:city:v1','')
 const [activeTab,setActiveTab]=useState('dashboard')
 const [showSplash,setShowSplash]=useState(true)
 const [importMessage,setImportMessage]=useState('')
 const [importing,setImporting]=useState(false)
 useEffect(()=>{const timer=window.setTimeout(()=>setShowSplash(false),1800);return()=>window.clearTimeout(timer)},[])
 const [selectedFolderId,setSelectedFolderId]=useState(null)
 const selectedFolder=useMemo(()=>folders.find(folder=>folder.id===selectedFolderId),[folders,selectedFolderId])
 const openFolder=id=>{setSelectedFolderId(id);setActiveTab('folders')}
 const createFolder=(name,icon)=>setFolders(current=>[...current,{id:createId(),name,icon,items:[]}])
 const renameFolder=(id,name)=>setFolders(current=>current.map(folder=>folder.id===id?{...folder,name}:folder))
 const deleteFolder=id=>{setFolders(current=>current.filter(folder=>folder.id!==id));if(selectedFolderId===id)setSelectedFolderId(null)}
 const saveItem=(folderId,item,itemId)=>setFolders(current=>current.map(folder=>{if(folder.id!==folderId)return folder;const persist=entry=>{const bought=Boolean(entry)&&item.status==='bought';const amount=Number(item.paidAmount??(Number(item.quantity||0)*Number(item.price||0)));return {...item,id:entry?.id||itemId||createId(),status:bought?'bought':'pending',boughtAt:bought?(item.boughtAt||entry?.boughtAt||new Date().toISOString()):null,paidAmount:bought?amount:null}};const items=itemId?folder.items.map(entry=>entry.id===itemId?persist(entry):entry):[...folder.items,persist(null)];return {...folder,items}}))
 const toggleItem=(folderId,itemId)=>setFolders(current=>current.map(folder=>folder.id!==folderId?folder:{...folder,items:folder.items.map(item=>{if(item.id!==itemId)return item;const buying=item.status!=='bought';return {...item,status:buying?'bought':'pending',boughtAt:buying?new Date().toISOString():null,paidAmount:buying?Number(item.paidAmount??(Number(item.quantity||0)*Number(item.price||0))):null}})}))
 const markItemsBought=(folderId,itemIds)=>setFolders(current=>current.map(folder=>folder.id!==folderId?folder:{...folder,items:folder.items.map(item=>itemIds.includes(item.id)&&item.status!=='bought'?{...item,status:'bought',boughtAt:new Date().toISOString(),paidAmount:Number(item.paidAmount??(Number(item.quantity||0)*Number(item.price||0)))}:item)}))
 const markAllFolderItems=(folderId,bought)=>setFolders(current=>current.map(folder=>folder.id!==folderId?folder:{...folder,items:folder.items.map(item=>{if(bought&&item.status!=='bought')return {...item,status:'bought',boughtAt:new Date().toISOString(),paidAmount:Number(item.paidAmount??(Number(item.quantity||0)*Number(item.price||0)))};if(!bought&&item.status==='bought')return {...item,status:'pending',boughtAt:null,paidAmount:null};return item})}))
 const deleteItem=(folderId,itemId)=>setFolders(current=>current.map(folder=>folder.id!==folderId?folder:{...folder,items:folder.items.filter(item=>item.id!==itemId)}))
 const saveAccount=(account,id)=>setAccounts(current=>id?current.map(entry=>entry.id===id?{...account,id}:entry):[...current,{...account,id:createId()}])
 const toggleAccount=id=>setAccounts(current=>current.map(account=>account.id===id?{...account,status:account.status==='paid'?'pending':'paid',paidAt:account.status==='paid'?null:new Date().toISOString()}:account))
 const deleteAccount=id=>setAccounts(current=>current.filter(account=>account.id!==id))
 const reset=()=>{setFolders(initialFolders);setSelectedFolderId(null);setActiveTab('dashboard')}
 const handleImport=async()=>{setImporting(true);setImportMessage('');try{const result=await importLocalData();setImportMessage(result.imported?`Importação concluída (${result.count} conjuntos de dados). Os dados locais foram mantidos.`:'Não foram encontrados dados locais para importar.')}catch(e){console.error(e);setImportMessage('Não foi possível importar. Verifique a conexão e as regras do Firestore.')}finally{setImporting(false)}}
 if(!authReady)return <div className="flex min-h-screen items-center justify-center bg-[#07111f] text-sm text-slate-400">Conectando ao Nosso Lar Hub...</div>
 if(!user)return <GoogleLogin/>
 if(!dataReady)return <div className="flex min-h-screen items-center justify-center bg-[#07111f] text-sm text-slate-400">Sincronizando os dados do casal...</div>
 const titles={dashboard:'Seu lar, em harmonia',folders:selectedFolder?'Detalhes da pasta':'Organize por pastas',accounts:'Contas da casa',care:'Cuidados do lar',trips:'Viagens',wishes:'Desejos do casal',christmas:'Presentes de Natal',history:'Histórico',settings:'Ajustes'}
 const goTo=tab=>{setActiveTab(tab);if(tab!=='folders')setSelectedFolderId(null)}
 return <div className="min-h-screen bg-night text-slate-100"><div className="pointer-events-none fixed inset-0 overflow-hidden"><div className="absolute -left-48 top-20 h-96 w-96 rounded-full bg-cyan/[0.05] blur-[110px]"/><div className="absolute -right-48 top-[38%] h-[30rem] w-[30rem] rounded-full bg-violet-500/[0.06] blur-[130px]"/></div><header className="relative z-10 mx-auto flex max-w-7xl flex-col gap-5 px-5 pb-6 pt-7 md:px-8 md:pb-7 md:pt-8"><div className="flex items-center justify-between gap-4"><div className="flex min-w-0 items-center gap-3"><div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-cyan/20 bg-[#0b1a2d] shadow-[0_0_24px_rgba(56,217,245,.12)] md:h-14 md:w-14"><img src="/logo.svg" alt="Logo Nosso Lar Hub" className="h-full w-full object-contain" onError={event=>{event.currentTarget.src="/logo.png"}}/></div><div className="min-w-0"><h1 className="text-lg font-extrabold tracking-tight text-white sm:text-xl">Nosso Lar <span className="text-cyan">Hub</span></h1><p className="hidden text-[10px] font-semibold uppercase tracking-[.2em] text-slate-600 sm:block">Planejar · cuidar · realizar</p></div></div><div className="hidden shrink-0 items-center gap-2 rounded-full border border-white/[0.07] bg-white/[0.03] px-3 py-2 text-xs text-slate-400 sm:flex"><Sparkles size={14} className="text-cyan"/> Um lar organizado, a dois</div></div><nav aria-label="Navegação principal" className="hidden w-full justify-center rounded-full border border-white/[0.07] bg-white/[0.03] p-2 md:flex"><div className="flex w-full items-center justify-center gap-1 lg:gap-2">{desktopTabs.map(({id,label,Icon})=>{const selected=activeTab===id;return <button key={id} onClick={()=>goTo(id)} title={label} aria-label={label} aria-current={selected?'page':undefined} className={`flex min-w-0 items-center justify-center gap-1.5 rounded-full px-2 py-2 text-xs transition lg:gap-2 lg:px-3 ${selected?'bg-cyan/10 text-cyan':'text-slate-500 hover:bg-white/[0.05] hover:text-slate-200'}`}><Icon size={17} strokeWidth={selected?2.4:1.8}/><span className="hidden whitespace-nowrap font-medium xl:inline">{label}</span></button>})}</div></nav></header><main className="relative z-10 mx-auto min-h-[65vh] max-w-7xl px-5 pb-32 md:px-8 md:pb-16"><div className="mb-6"><p className="section-kicker">NOSSO LAR HUB</p><h2 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">{titles[activeTab]||'Organização da casa'}</h2></div>{error&&<div role="alert" className="mb-5 rounded-xl border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-300">{error}</div>}{activeTab==='dashboard'&&<Dashboard folders={folders} onOpenFolder={openFolder} onGoFolders={()=>goTo('folders')} />}{activeTab==='folders'&&(selectedFolder?<FolderDetails key={selectedFolder.id} folder={selectedFolder} city={city} onBack={()=>setSelectedFolderId(null)} onSaveItem={saveItem} onToggleItem={toggleItem} onMarkItemsBought={markItemsBought} onMarkAllFolderItems={markAllFolderItems} onDeleteItem={deleteItem}/>:<Folders folders={folders} onCreate={createFolder} onRename={renameFolder} onDelete={deleteFolder} onOpen={openFolder} onMarkAllBought={markAllFolderItems}/>)}{activeTab==='accounts'&&<Accounts accounts={accounts} onSave={saveAccount} onToggle={toggleAccount} onDelete={deleteAccount}/>}{activeTab==='care'&&<CareTasks/>}{activeTab==='trips'&&<Trips/>}{activeTab==='wishes'&&<Wishlist/>}{activeTab==='christmas'&&<Christmas/>}{activeTab==='history'&&<History folders={folders}/>}{activeTab==='settings'&&<Settings onReset={reset} city={city} onCityChange={setCity} user={user} onLogout={logout} onImport={handleImport} showImport={hasLocalData} importing={importing} importMessage={importMessage}/>}</main><BottomNavigation active={activeTab} onChange={goTo} user={user} onLogout={logout}/>{showSplash&&<div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#07111f] px-8" role="status" aria-label="Abrindo Nosso Lar Hub"><div className="flex flex-col items-center"><img src="/logo.svg" alt="Nosso Lar Hub" className="h-32 w-32 max-w-[75vw] object-contain drop-shadow-[0_0_36px_rgba(56,217,245,.25)] sm:h-40 sm:w-40" onError={event=>{event.currentTarget.src="/logo.png"}}/><p className="mt-5 text-sm font-semibold tracking-[.28em] text-cyan">PLANEJAR · CUIDAR · REALIZAR</p></div></div>}<footer className="relative z-10 hidden border-t border-white/[0.05] py-5 text-center text-[11px] text-slate-700 md:block">Feito para cuidar do que importa: nosso lar.</footer></div>
}
