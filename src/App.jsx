import { useEffect, useMemo, useState } from 'react'
import { Sparkles } from 'lucide-react'
import { LayoutDashboard, Folder, Wallet, ClipboardList, Plane, Heart, Gift, History as HistoryIcon, Settings as SettingsIcon, ShoppingCart, ChartPie } from 'lucide-react'
import BottomNavigation from './components/BottomNavigation'
import Dashboard from './pages/Dashboard'
import Folders from './pages/Folders'
import FolderDetails from './pages/FolderDetails'
import Accounts from './pages/Accounts'
import ShoppingList from './pages/ShoppingList'
import Budget from './pages/Budget'
import CareTasks from './pages/CareTasks'
import Trips from './pages/Trips'
import Wishlist from './pages/Wishlist'
import Christmas from './pages/Christmas'
import History from './pages/History'
import Settings from './pages/Settings'
import GoogleLogin from './components/GoogleLogin'
import { useSharedData } from './hooks/useSharedData'
import { useSharedDataContext } from './context/SharedDataContext'
import { getDailyAlerts, getDailyAlertSummary } from './utils/dailyAlerts'

const createId=()=>globalThis.crypto?.randomUUID?.()||`id-${Date.now()}-${Math.random().toString(16).slice(2)}`
const desktopTabs=[{id:'dashboard',label:'Painel',Icon:LayoutDashboard},{id:'folders',label:'Pastas',Icon:Folder},{id:'accounts',label:'Contas',Icon:Wallet},{id:'shopping',label:'Mercado',Icon:ShoppingCart},{id:'budget',label:'Orçamento',Icon:ChartPie},{id:'care',label:'Cuidados',Icon:ClipboardList},{id:'trips',label:'Viagens',Icon:Plane},{id:'wishes',label:'Desejos',Icon:Heart},{id:'christmas',label:'Natal',Icon:Gift},{id:'history',label:'Histórico',Icon:HistoryIcon},{id:'settings',label:'Ajustes',Icon:SettingsIcon}]
const initialFolders=[
 {id:'compras-casa',name:'Compras de Casa',icon:'shopping',items:[]},
 {id:'reforma-casa',name:'Reforma da Casa',icon:'house',items:[]},
 {id:'manutencao-carro',name:'Manutenção do Carro',icon:'car',items:[]},
 {id:'presentes-natal',name:'Presentes de Natal',icon:'gift',items:[]},
 {id:'pessoal',name:'Pessoal',icon:'user',items:[]},
]
export default function App() {
 const {user,authReady,profileReady,houseReady,dataReady,error,data,logout,importLocalData,restoreHouseData,hasLocalData,house,houseId,pendingInviteCode,legacyAvailable,createHouse,getInviteDetails,acceptInvite,createInvite,cancelInvite,leaveHouse,migrateLegacyData,dismissInvite}=useSharedDataContext()
 const [folders,setFolders]=useSharedData('nosso-lar-hub:folders:v1',initialFolders)
 const [accounts,setAccounts]=useSharedData('nosso-lar-hub:accounts:v1',[])
 const [careTasks]=useSharedData('nosso-lar-hub:care-tasks:v1',[])
 const [city,setCity]=useSharedData('nosso-lar-hub:city:v1','')
 const [activeTab,setActiveTab]=useState('dashboard')
 const [showSplash,setShowSplash]=useState(true)
 const [importMessage,setImportMessage]=useState('')
 const [importing,setImporting]=useState(false)
 const [houseName,setHouseName]=useState('')
 const [manualInvite,setManualInvite]=useState('')
 const [gateBusy,setGateBusy]=useState(false)
 const [gateMessage,setGateMessage]=useState('')
 const [inviteDetails,setInviteDetails]=useState(null)
 const [inviteChecked,setInviteChecked]=useState(false)
 const [activeInvite,setActiveInvite]=useState(null)
 const [houseActionMessage,setHouseActionMessage]=useState('')
 const [isOnline,setIsOnline]=useState(()=>navigator.onLine)
 const [waitingWorker,setWaitingWorker]=useState(null)
 const [installPrompt,setInstallPrompt]=useState(null)
 const [isIos,setIsIos]=useState(false)
 const [notificationsEnabled,setNotificationsEnabled]=useState(()=>{try{return window.localStorage.getItem('nosso-lar-hub:notifications')==='true'}catch{return false}})
 const [notificationMessage,setNotificationMessage]=useState('')
 const dailyAlertCount=getDailyAlerts(accounts,careTasks).total
 useEffect(()=>{
  if(!notificationsEnabled||!user||!dataReady||!('Notification' in window)||Notification.permission!=='granted')return
  const alerts=getDailyAlerts(accounts,careTasks)
  if(!alerts.total)return
  const today=new Date()
  const localDay=`${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,'0')}-${String(today.getDate()).padStart(2,'0')}`
  const storageKey='nosso-lar-hub:last-notification-date'
  try {
   if(window.localStorage.getItem(storageKey)===localDay)return
   new Notification('Atenção hoje',{body:getDailyAlertSummary(alerts),icon:'/logo.svg',tag:`nosso-lar-hub-${localDay}`})
   window.localStorage.setItem(storageKey,localDay)
  } catch(error) { console.warn('Não foi possível exibir o resumo de notificações:',error) }
 },[notificationsEnabled,user,dataReady,accounts,careTasks])
 useEffect(()=>{const timer=window.setTimeout(()=>setShowSplash(false),1800);return()=>window.clearTimeout(timer)},[])
 useEffect(()=>{
  if(!import.meta.env.PROD||!('serviceWorker' in navigator))return
  let registration
  let refreshing=false
  const announceUpdate=()=>{if(registration?.waiting&&navigator.serviceWorker.controller)setWaitingWorker(registration.waiting)}
  const handleControllerChange=()=>{if(refreshing)return;refreshing=true;window.location.reload()}
  navigator.serviceWorker.addEventListener('controllerchange',handleControllerChange)
  navigator.serviceWorker.register('/sw.js').then(nextRegistration=>{
   registration=nextRegistration
   announceUpdate()
   registration.addEventListener('updatefound',()=>{
    const installing=registration.installing
    if(!installing)return
    installing.addEventListener('statechange',()=>{
     if(installing.state==='installed'&&navigator.serviceWorker.controller)announceUpdate()
    })
   })
   registration.update().catch(()=>{})
  }).catch(error=>console.warn('Não foi possível registrar o modo offline:',error))
  return()=>navigator.serviceWorker.removeEventListener('controllerchange',handleControllerChange)
 },[])
 useEffect(()=>{
  const updateOnline=()=>setIsOnline(navigator.onLine)
  window.addEventListener('online',updateOnline);window.addEventListener('offline',updateOnline)
  const userAgent=navigator.userAgent||''
  setIsIos(/iPad|iPhone|iPod/.test(userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1))
  const captureInstall=event=>{event.preventDefault();setInstallPrompt(event)}
  const installed=()=>setInstallPrompt(null)
  window.addEventListener('beforeinstallprompt',captureInstall);window.addEventListener('appinstalled',installed)
  return()=>{window.removeEventListener('online',updateOnline);window.removeEventListener('offline',updateOnline);window.removeEventListener('beforeinstallprompt',captureInstall);window.removeEventListener('appinstalled',installed)}
 },[])
 const installApp=async()=>{if(!installPrompt)return;await installPrompt.prompt();await installPrompt.userChoice;setInstallPrompt(null)}
 const activateUpdate=()=>waitingWorker?.postMessage({type:'SKIP_WAITING'})
 useEffect(()=>{let alive=true;if(!user||!pendingInviteCode){setInviteDetails(null);setInviteChecked(false);return}setInviteChecked(false);getInviteDetails(pendingInviteCode).then(details=>{if(alive)setInviteDetails(details)}).catch(e=>{console.error(e);if(alive)setInviteDetails(null)}).finally(()=>{if(alive)setInviteChecked(true)});return()=>{alive=false}},[user,pendingInviteCode,getInviteDetails])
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
 if(!profileReady||!houseReady)return <div className="flex min-h-screen items-center justify-center bg-[#07111f] text-sm text-slate-400">Localizando sua casa...</div>
 if(pendingInviteCode&&!inviteChecked)return <div className="flex min-h-screen items-center justify-center bg-[#07111f] text-sm text-slate-400">Verificando convite...</div>
 if(pendingInviteCode&&inviteChecked&&!inviteDetails)return <main className="flex min-h-screen items-center justify-center bg-[#07111f] px-5 text-slate-100"><section className="glass-card w-full max-w-md p-7 text-center"><h1 className="text-xl font-bold text-white">Convite indisponível</h1><p className="mt-3 text-sm text-slate-400">Este convite não existe, foi cancelado ou a casa não está mais disponível.</p><button onClick={dismissInvite} className="primary-button mt-6 w-full justify-center">Continuar</button></section></main>
 if(pendingInviteCode&&inviteDetails)return <main className="flex min-h-screen items-center justify-center bg-[#07111f] px-5 py-10 text-slate-100"><section className="glass-card w-full max-w-md p-7 text-center"><img src="/logo.svg" alt="Nosso Lar Hub" className="mx-auto mb-5 h-24 w-24 object-contain"/><p className="section-kicker">CONVITE PARA COMPARTILHAR</p><h1 className="mt-2 text-2xl font-extrabold text-white">Você foi convidado para a casa {inviteDetails.house.nome}</h1>{houseId&&houseId!==inviteDetails.invite.casaId&&<p className="mt-4 text-sm text-amber-300">Você já pertence à casa {house?.nome||'atual'}. Ao continuar, sairá dela e entrará nesta casa.</p>}<p className="mt-4 text-sm text-slate-400">Convite válido por tempo limitado e com número de utilizações restrito.</p><button disabled={gateBusy} onClick={async()=>{setGateBusy(true);setGateMessage('');try{if(houseId&&houseId!==inviteDetails.invite.casaId&&!window.confirm('Você já pertence a outra casa. Deseja sair dela e entrar nesta casa?'))return;await acceptInvite(pendingInviteCode,true)}catch(e){setGateMessage(e.message||'Não foi possível aceitar o convite.')}finally{setGateBusy(false)}}} className="primary-button mt-6 w-full justify-center disabled:opacity-60">{gateBusy?'Entrando...':'Entrar nesta casa'}</button><button onClick={dismissInvite} className="mt-3 text-sm text-slate-500 hover:text-white">Agora não</button>{gateMessage&&<p role="alert" className="mt-4 text-sm text-rose-300">{gateMessage}</p>}</section></main>
 if(!houseId)return <main className="flex min-h-screen items-center justify-center bg-[#07111f] px-5 py-10 text-slate-100"><section className="glass-card w-full max-w-lg p-7 sm:p-9"><img src="/logo.svg" alt="Nosso Lar Hub" className="mx-auto mb-5 h-24 w-24 object-contain"/><p className="section-kicker text-center">SEU ESPAÇO COMPARTILHADO</p><h1 className="mt-2 text-center text-2xl font-extrabold text-white">Vamos organizar seu lar?</h1><p className="mt-3 text-center text-sm text-slate-400">Crie uma casa ou entre usando o convite que recebeu.</p><form onSubmit={async event=>{event.preventDefault();setGateBusy(true);setGateMessage('');try{await createHouse(houseName)}catch(e){setGateMessage(e.message||'Não foi possível criar sua casa.')}finally{setGateBusy(false)}}} className="mt-7 space-y-3"><label className="field-label">Nome da casa<input value={houseName} onChange={event=>setHouseName(event.target.value)} className="field-input" placeholder="Ex.: Casa do Henrique e da Maria" required maxLength={80}/></label><button disabled={gateBusy||!houseName.trim()} className="primary-button w-full justify-center disabled:opacity-60">{gateBusy?'Criando...':'Criar minha casa'}</button></form><div className="my-6 flex items-center gap-3 text-xs text-slate-600"><span className="h-px flex-1 bg-white/10"/><span>OU</span><span className="h-px flex-1 bg-white/10"/></div><form onSubmit={event=>{event.preventDefault();const code=manualInvite.trim();if(code)window.location.href=window.location.pathname+'?convite='+encodeURIComponent(code)}} className="space-y-3"><label className="field-label">Código de convite<input value={manualInvite} onChange={event=>setManualInvite(event.target.value)} className="field-input" placeholder="Cole o código recebido"/></label><button disabled={!manualInvite.trim()} className="secondary-button w-full justify-center">Entrar com um código de convite</button></form>{gateMessage&&<p role="alert" className="mt-4 text-sm text-rose-300">{gateMessage}</p>}</section></main>
 if(!dataReady)return <div className="flex min-h-screen items-center justify-center bg-[#07111f] text-sm text-slate-400">Sincronizando os dados da casa...</div>
 if(!house)return <main className="flex min-h-screen items-center justify-center bg-[#07111f] px-5 text-slate-100"><section className="glass-card w-full max-w-md p-7 text-center"><h1 className="text-xl font-bold text-white">Casa indisponível</h1><p className="mt-3 text-sm text-slate-400">O documento desta casa não foi encontrado ou você não tem acesso. Saia da conta e entre novamente por um convite válido.</p><button onClick={logout} className="primary-button mt-6 w-full justify-center">Sair da conta</button></section></main>
 const titles={dashboard:'Seu lar, em harmonia',folders:selectedFolder?'Detalhes da pasta':'Organize por pastas',accounts:'Contas da casa',shopping:'Lista de compras do mercado',budget:'Orçamento do mês',care:'Cuidados do lar',trips:'Viagens',wishes:'Desejos do casal',christmas:'Presentes de Natal',history:'Histórico',settings:'Ajustes'}
 const goTo=tab=>{setActiveTab(tab);if(tab!=='folders')setSelectedFolderId(null)}
 return <div className="min-h-screen bg-night text-slate-100"><div className="pointer-events-none fixed inset-0 overflow-hidden"><div className="absolute -left-48 top-20 h-96 w-96 rounded-full bg-cyan/[0.05] blur-[110px]"/><div className="absolute -right-48 top-[38%] h-[30rem] w-[30rem] rounded-full bg-violet-500/[0.06] blur-[130px]"/></div><header className="relative z-10 mx-auto flex max-w-7xl flex-col gap-5 px-5 pb-6 pt-7 md:px-8 md:pb-7 md:pt-8"><div className="flex items-center justify-between gap-4"><div className="flex min-w-0 items-center gap-3"><div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-cyan/20 bg-[#0b1a2d] shadow-[0_0_24px_rgba(56,217,245,.12)] md:h-14 md:w-14"><img src="/logo.svg" alt="Logo Nosso Lar Hub" className="h-full w-full object-contain" onError={event=>{event.currentTarget.src="/logo.png"}}/></div><div className="min-w-0"><h1 className="text-lg font-extrabold tracking-tight text-white sm:text-xl">Nosso Lar <span className="text-cyan">Hub</span></h1><p className="hidden text-[10px] font-semibold uppercase tracking-[.2em] text-slate-600 sm:block">Planejar · cuidar · realizar</p></div></div><div className="hidden shrink-0 items-center gap-2 rounded-full border border-white/[0.07] bg-white/[0.03] px-3 py-2 text-xs text-slate-400 sm:flex"><Sparkles size={14} className="text-cyan"/> Um lar organizado, a dois</div></div><nav aria-label="Navegação principal" className="hidden w-full justify-center rounded-full border border-white/[0.07] bg-white/[0.03] p-2 md:flex"><div className="flex w-full items-center justify-center gap-1 lg:gap-2">{desktopTabs.map(({id,label,Icon})=>{const selected=activeTab===id;return <button key={id} onClick={()=>goTo(id)} title={label} aria-label={label} aria-current={selected?'page':undefined} className={`flex min-w-0 items-center justify-center gap-1.5 rounded-full px-2 py-2 text-xs transition lg:gap-2 lg:px-3 ${selected?'bg-cyan/10 text-cyan':'text-slate-500 hover:bg-white/[0.05] hover:text-slate-200'}`}><span className="relative"><Icon size={17} strokeWidth={selected?2.4:1.8}/>{id==='dashboard'&&dailyAlertCount>0&&<span className="absolute -right-2 -top-2 min-w-4 rounded-full bg-rose-500 px-1 text-center text-[9px] font-bold leading-4 text-white">{dailyAlertCount>99?'99+':dailyAlertCount}</span>}</span><span className="hidden whitespace-nowrap font-medium xl:inline">{label}</span></button>})}</div></nav></header><main className="relative z-10 mx-auto min-h-[65vh] max-w-7xl px-5 pb-32 md:px-8 md:pb-16"><div className="mb-6"><p className="section-kicker">NOSSO LAR HUB</p><h2 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">{titles[activeTab]||'Organização da casa'}</h2></div>{!isOnline&&<div role="status" className="mb-4 rounded-xl border border-amber-400/20 bg-amber-400/[0.06] px-3 py-2 text-xs text-amber-200">Sem conexão · mostrando os dados disponíveis neste aparelho.</div>}{waitingWorker&&<div role="status" className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-cyan/20 bg-cyan/[0.06] px-3 py-2 text-xs text-cyan-100"><span>Nova versão disponível</span><button onClick={activateUpdate} className="rounded-lg bg-cyan px-3 py-1.5 font-bold text-[#06202b]">Atualizar</button></div>}{error&&<div role="alert" className="mb-5 rounded-xl border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-300">{error}</div>}{activeTab==='dashboard'&&<Dashboard folders={folders} onOpenFolder={openFolder} onGoFolders={()=>goTo('folders')} onGoBudget={()=>goTo('budget')} />}{activeTab==='folders'&&(selectedFolder?<FolderDetails key={selectedFolder.id} folder={selectedFolder} city={city} onBack={()=>setSelectedFolderId(null)} onSaveItem={saveItem} onToggleItem={toggleItem} onMarkItemsBought={markItemsBought} onMarkAllFolderItems={markAllFolderItems} onDeleteItem={deleteItem}/>:<Folders folders={folders} onCreate={createFolder} onRename={renameFolder} onDelete={deleteFolder} onOpen={openFolder} onMarkAllBought={markAllFolderItems}/>)}{activeTab==='accounts'&&<Accounts accounts={accounts} onSave={saveAccount} onToggle={toggleAccount} onDelete={deleteAccount}/>}{activeTab==='shopping'&&<ShoppingList/>}{activeTab==='budget'&&<Budget/>}{activeTab==='care'&&<CareTasks/>}{activeTab==='trips'&&<Trips/>}{activeTab==='wishes'&&<Wishlist/>}{activeTab==='christmas'&&<Christmas/>}{activeTab==='history'&&<History folders={folders}/>}{activeTab==='settings'&&<Settings onReset={reset} city={city} onCityChange={setCity} user={user} onLogout={logout} installPrompt={installPrompt} isIos={isIos} onInstall={installApp} notificationsEnabled={notificationsEnabled} onNotificationChange={enabled=>{setNotificationsEnabled(enabled);try{window.localStorage.setItem('nosso-lar-hub:notifications',String(enabled))}catch{}}} notificationMessage={notificationMessage} onNotificationMessage={setNotificationMessage} onImport={handleImport} showImport={hasLocalData} houseData={data} onRestoreBackup={restoreHouseData} importing={importing} importMessage={importMessage} house={house} onCreateInvite={async()=>{try{const result=await createInvite();setActiveInvite(result);setHouseActionMessage('Convite criado. Ele pode ser usado até duas vezes e expira em 7 dias.')}catch(e){setHouseActionMessage(e.message||'Não foi possível criar o convite.')}}} activeInvite={activeInvite} onCancelInvite={async()=>{try{await cancelInvite(activeInvite.code);setActiveInvite(null);setHouseActionMessage('Convite cancelado.')}catch(e){setHouseActionMessage('Não foi possível cancelar o convite.')}}} houseActionMessage={houseActionMessage} onLeaveHouse={async()=>{const last=(house?.membros||[]).length<=1;const message=last?'Você é a última pessoa nesta casa. Ao sair, os dados da casa serão excluídos permanentemente. Deseja continuar?':'Deseja sair desta casa? Você poderá entrar em outra por convite.';if(!window.confirm(message))return;try{await leaveHouse();setHouseActionMessage(last?'Casa excluída.':'Você saiu da casa.')}catch(e){setHouseActionMessage(e.message||'Não foi possível sair da casa.')}}} legacyAvailable={legacyAvailable} onMigrateLegacy={async()=>{if(!window.confirm('Copiar os dados antigos para esta casa? O documento original será preservado.'))return;try{const result=await migrateLegacyData();setHouseActionMessage(result.migrated?'Dados antigos copiados para esta casa.':'Não há dados antigos para migrar.')}catch(e){setHouseActionMessage(e.message||'Não foi possível migrar os dados.')}}}/>}</main><BottomNavigation active={activeTab} onChange={goTo} user={user} onLogout={logout} pendingCount={dailyAlertCount}/>{showSplash&&<div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#07111f] px-8" role="status" aria-label="Abrindo Nosso Lar Hub"><div className="flex flex-col items-center"><img src="/logo.svg" alt="Nosso Lar Hub" className="h-32 w-32 max-w-[75vw] object-contain drop-shadow-[0_0_36px_rgba(56,217,245,.25)] sm:h-40 sm:w-40" onError={event=>{event.currentTarget.src="/logo.png"}}/><p className="mt-5 text-sm font-semibold tracking-[.28em] text-cyan">PLANEJAR · CUIDAR · REALIZAR</p></div></div>}<footer className="relative z-10 hidden border-t border-white/[0.05] py-5 text-center text-[11px] text-slate-700 md:block">Feito para cuidar do que importa: nosso lar.</footer></div>
}
