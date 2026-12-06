import { ArrowUpRight, ShoppingBasket, House, CarFront, Gift, UserRound, Folder } from 'lucide-react'
import { formatCurrency } from '../utils/currency'
const icons={shopping:ShoppingBasket,house:House,car:CarFront,gift:Gift,user:UserRound,folder:Folder}
export default function FolderCard({folder,onClick}) {
 const Icon=icons[folder.icon]||Folder
 const pending=(folder.items||[]).filter(item=>item.status==='pending')
 const subtotal=pending.reduce((sum,item)=>sum+(Number(item.quantity)||0)*(Number(item.price)||0),0)
 return <button onClick={onClick} className="glass-card group w-full p-5 text-left transition duration-200 hover:-translate-y-1 hover:border-cyan/30 hover:shadow-glow"><div className="mb-5 flex items-start justify-between"><span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/[0.06] text-cyan"><Icon size={21}/></span><ArrowUpRight size={18} className="text-slate-600 transition group-hover:text-cyan"/></div><h3 className="font-semibold text-white">{folder.name}</h3><p className="mt-1 text-xs text-slate-500">{(folder.items||[]).length} {(folder.items||[]).length===1?'item':'itens'} · {pending.length} pendentes</p><div className="mt-4 border-t border-white/[0.07] pt-3"><p className="text-[11px] uppercase tracking-[.14em] text-slate-500">Subtotal pendente</p><p className="mt-1 text-xl font-bold tracking-tight text-white">{formatCurrency(subtotal)}</p></div></button>
}
