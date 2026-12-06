import { ArrowUpRight, ShoppingBasket, House, CarFront, Gift, UserRound, Folder, CheckCheck } from 'lucide-react'
import { formatCurrency } from '../utils/currency'
const icons={shopping:ShoppingBasket,house:House,car:CarFront,gift:Gift,user:UserRound,folder:Folder}
export default function FolderCard({folder,onClick,onMarkAllBought}) {
 const Icon=icons[folder.icon]||Folder
 const items=folder.items||[]
 const pending=items.filter(item=>item.status!=='bought')
 const bought=items.length-pending.length
 const subtotal=pending.reduce((sum,item)=>sum+(Number(item.quantity)||0)*(Number(item.price)||0),0)
 const markAll=()=>{if(pending.length&&window.confirm('Confirmar que comprou todos os itens pendentes desta pasta?'))onMarkAllBought?.(folder.id,true)}
 return <article className="glass-card w-full p-5 transition duration-200 hover:-translate-y-1 hover:border-cyan/30 hover:shadow-glow"><button onClick={onClick} className="group block w-full text-left"><div className="mb-5 flex items-start justify-between"><span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/[0.06] text-cyan"><Icon size={21}/></span><ArrowUpRight size={18} className="text-slate-600 transition group-hover:text-cyan"/></div><h3 className="font-semibold text-white">{folder.name}</h3><p className="mt-1 text-xs text-slate-500">{items.length} {items.length===1?'item':'itens'} · {pending.length} pendentes · {bought} comprados</p><div className="mt-4 border-t border-white/[0.07] pt-3"><p className="text-[11px] uppercase tracking-[.14em] text-slate-500">Subtotal pendente</p><p className="mt-1 text-xl font-bold tracking-tight text-white">{formatCurrency(subtotal)}</p></div></button><button type="button" onClick={markAll} disabled={!pending.length} className="secondary-button mt-4 w-full !justify-center !px-3 !py-2 disabled:cursor-not-allowed disabled:opacity-40"><CheckCheck size={15}/> Marcar tudo como comprado</button></article>
}
