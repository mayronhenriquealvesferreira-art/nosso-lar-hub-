import { useState } from 'react'
import { LayoutDashboard, Folder, Wallet, Settings, ClipboardList, Plane, Heart, Gift, History as HistoryIcon, ShoppingCart, Menu as MenuIcon, X, LogOut } from 'lucide-react'

const tabs = [{id:'dashboard',label:'Painel',Icon:LayoutDashboard},{id:'folders',label:'Pastas',Icon:Folder},{id:'accounts',label:'Contas',Icon:Wallet},{id:'shopping',label:'Mercado',Icon:ShoppingCart},{id:'care',label:'Cuidados',Icon:ClipboardList},{id:'trips',label:'Viagens',Icon:Plane},{id:'wishes',label:'Desejos',Icon:Heart},{id:'christmas',label:'Natal',Icon:Gift},{id:'history',label:'Histórico',Icon:HistoryIcon},{id:'settings',label:'Ajustes',Icon:Settings}]
const primaryTabs=tabs.slice(0,4)

export default function BottomNavigation({active,onChange,user,onLogout,pendingCount=0}) {
 const [menuOpen,setMenuOpen]=useState(false)
 const navigate=id=>{onChange(id);setMenuOpen(false)}
 return <>
  <nav aria-label="Navegação inferior" className="fixed inset-x-0 bottom-0 z-40 border-t border-white/[0.07] bg-[#091525]/95 px-2 pt-2 pb-[calc(env(safe-area-inset-bottom)+0.5rem)] backdrop-blur-xl md:hidden">
   <div className="mx-auto grid max-w-lg grid-cols-5 gap-1">
    {primaryTabs.map(({id,label,Icon})=>{const selected=active===id;return <button key={id} onClick={()=>navigate(id)} className={`flex min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-1 py-1.5 text-[10px] transition ${selected?'bg-cyan/10 text-cyan':'text-slate-500'}`} aria-current={selected?'page':undefined}><span className="relative"><Icon size={19} strokeWidth={selected?2.4:1.8}/>{id==='dashboard'&&pendingCount>0&&<span className="absolute -right-2 -top-2 min-w-4 rounded-full bg-rose-500 px-1 text-center text-[9px] font-bold leading-4 text-white">{pendingCount>99?'99+':pendingCount}</span>}</span><span className="font-medium">{label}</span></button>})}
    <button onClick={()=>setMenuOpen(true)} aria-expanded={menuOpen} aria-controls="mobile-navigation-drawer" className={`flex min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-1 py-1.5 text-[10px] transition ${menuOpen?'bg-cyan/10 text-cyan':'text-slate-500'}`}><MenuIcon size={19}/><span className="font-medium">Menu</span></button>
   </div>
  </nav>
  {menuOpen&&<div className="fixed inset-0 z-[60] md:hidden" role="presentation">
   <button aria-label="Fechar menu" onClick={()=>setMenuOpen(false)} className="absolute inset-0 h-full w-full bg-black/65 backdrop-blur-[2px]"/>
   <aside id="mobile-navigation-drawer" role="dialog" aria-modal="true" aria-label="Menu de navegação" className="absolute inset-y-0 left-0 flex w-[min(86vw,340px)] flex-col border-r border-white/10 bg-[#091525] px-5 pb-[max(env(safe-area-inset-bottom),1rem)] pt-[max(env(safe-area-inset-top),1rem)] shadow-2xl animate-[drawer-in_.22s_ease-out]">
    <div className="mb-6 flex items-center justify-between"><span className="text-sm font-bold text-white">Navegação</span><button onClick={()=>setMenuOpen(false)} aria-label="Fechar menu" className="icon-button h-10 w-10"><X size={20}/></button></div>
    <div className="mb-6 flex items-center gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.035] p-3"><img src={user?.photoURL||'/logo.svg'} alt="" className="h-11 w-11 rounded-full border border-cyan/20 object-cover"/><div className="min-w-0"><p className="truncate text-sm font-semibold text-white">{user?.displayName||'Conta Google'}</p><p className="truncate text-xs text-slate-500">{user?.email}</p></div></div>
    <nav className="flex-1 space-y-1 overflow-y-auto" aria-label="Todas as abas">{tabs.map(({id,label,Icon})=>{const selected=active===id;return <button key={id} onClick={()=>navigate(id)} className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm transition ${selected?'bg-cyan/10 text-cyan':'text-slate-400 hover:bg-white/[0.05] hover:text-white'}`} aria-current={selected?'page':undefined}><span className="relative"><Icon size={19}/>{id==='dashboard'&&pendingCount>0&&<span className="absolute -right-2 -top-2 min-w-4 rounded-full bg-rose-500 px-1 text-center text-[9px] font-bold leading-4 text-white">{pendingCount>99?'99+':pendingCount}</span>}</span><span className="font-medium">{label}</span></button>})}</nav>
    <button onClick={()=>{setMenuOpen(false);onLogout()}} className="secondary-button mt-4 w-full justify-center"><LogOut size={16}/> Sair</button>
   </aside>
  </div>}
 </>
}
