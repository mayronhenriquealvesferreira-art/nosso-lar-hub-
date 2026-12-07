import { RotateCcw, Info, Image, MapPin, LogOut, CloudUpload, Cloud, Home, UserPlus, Copy, Share2, XCircle, Users, Download, Bell } from 'lucide-react'
import HouseBackup from '../components/HouseBackup'

export default function Settings({
  onReset, city, onCityChange, user, onLogout, onImport, showImport, importing, importMessage,
  installPrompt, isIos, onInstall, notificationsEnabled, onNotificationChange, notificationMessage, onNotificationMessage,
  house, onCreateInvite, activeInvite, onCancelInvite, houseActionMessage, onLeaveHouse,
  legacyAvailable, onMigrateLegacy, houseData, onRestoreBackup,
}) {
  const members = house?.membrosInfo || []
  const copyInvite = async () => {
    if (!activeInvite?.url) return
    try { await navigator.clipboard.writeText(activeInvite.url); window.alert('Link copiado!') }
    catch { window.prompt('Copie o link do convite:', activeInvite.url) }
  }
  const shareInvite = async () => {
    if (!activeInvite?.url) return
    const shareData = { title: 'Convite para o Nosso Lar Hub', text: `Você foi convidado para a casa ${house?.nome || 'no Nosso Lar Hub'}.`, url: activeInvite.url }
    if (navigator.share) {
      try { await navigator.share(shareData) } catch (error) { if (error.name !== 'AbortError') window.alert('Não foi possível compartilhar este convite.') }
    } else {
      await copyInvite()
    }
  }
  return <div className="max-w-2xl space-y-5">
    <div><p className="section-kicker">Preferências</p><h2 className="section-title">Ajustes</h2><p className="mt-1 text-sm text-slate-500">Conta, casa e informações compartilhadas.</p></div>

    <HouseBackup houseData={houseData} onRestore={onRestoreBackup}/>

    <section className="glass-card p-5">
      <div className="flex items-center gap-3"><span className="rounded-xl bg-cyan/10 p-2.5 text-cyan"><Home size={19}/></span><div><h3 className="font-semibold text-white">Minha casa</h3><p className="text-xs text-slate-500">{house?.nome || 'Casa compartilhada'}</p></div></div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <div className="flex -space-x-2">{members.map(member=><img key={member.uid} src={member.foto || '/logo.svg'} alt={member.nome || 'Membro'} title={member.nome || member.email} className="h-10 w-10 rounded-full border-2 border-[#0b1a2d] bg-[#0b1a2d] object-cover" onError={event=>{event.currentTarget.src='/logo.png'}}/>)}</div>
        <div className="min-w-0 flex-1"><p className="text-sm font-medium text-white">{members.length} {members.length===1?'membro':'membros'}</p><p className="text-xs text-slate-500">Pessoas com acesso aos dados desta casa</p></div>
        <button onClick={onCreateInvite} className="primary-button"><UserPlus size={16}/> Convidar alguém</button>
      </div>
      {members.length>0&&<div className="mt-4 space-y-2">{members.map(member=><div key={member.uid} className="flex items-center gap-3 rounded-xl bg-white/[0.025] px-3 py-2"><img src={member.foto||'/logo.svg'} alt="" className="h-8 w-8 rounded-full object-cover" onError={event=>{event.currentTarget.src='/logo.png'}}/><div className="min-w-0"><p className="truncate text-sm text-slate-200">{member.nome}</p><p className="truncate text-xs text-slate-500">{member.email}</p></div>{member.uid===house?.criadoPor&&<span className="ml-auto text-[10px] text-cyan">Criador</span>}</div>)}</div>}
      {activeInvite&&<div className="mt-4 rounded-xl border border-cyan/20 bg-cyan/[0.04] p-4"><p className="text-sm font-semibold text-white">Convite pronto para compartilhar</p><p className="mt-1 break-all text-xs text-cyan">{activeInvite.url}</p><div className="mt-3 flex flex-wrap gap-2"><button onClick={copyInvite} className="secondary-button"><Copy size={15}/> Copiar link</button><button onClick={shareInvite} className="secondary-button"><Share2 size={15}/> Compartilhar</button><button onClick={onCancelInvite} className="secondary-button text-rose-300"><XCircle size={15}/> Cancelar convite</button></div><p className="mt-2 text-xs text-slate-500">Até 2 utilizações · validade de 7 dias</p></div>}
      {houseActionMessage&&<p className="mt-3 text-sm text-slate-400">{houseActionMessage}</p>}
      {legacyAvailable&&<div className="mt-4 rounded-xl border border-amber-400/20 bg-amber-400/[0.04] p-4"><h4 className="text-sm font-semibold text-white">Dados da casa antiga encontrados</h4><p className="mt-1 text-sm text-slate-400">Você pode copiar os dados antigos para esta casa. O documento original será preservado e não será apagado.</p><button onClick={onMigrateLegacy} className="secondary-button mt-3"><CloudUpload size={15}/> Trazer os dados da casa antiga</button></div>}
      <button onClick={onLeaveHouse} className="secondary-button mt-4 border-rose-400/20 text-rose-300 hover:bg-rose-400/10"><LogOut size={15}/> Sair desta casa</button>
    </section>

    {(installPrompt || isIos) && <section className="glass-card p-5">
      <div className="flex items-center gap-3"><span className="rounded-xl bg-cyan/10 p-2.5 text-cyan"><Download size={19}/></span><div><h3 className="font-semibold text-white">Instalar aplicativo</h3><p className="text-xs text-slate-500">Acesse o Nosso Lar Hub pela tela inicial.</p></div></div>
      {installPrompt && <button onClick={onInstall} className="primary-button mt-4"><Download size={16}/> Instalar app</button>}
      {isIos && <p className="mt-3 text-sm leading-6 text-slate-400">No iPhone: toque em Compartilhar e depois em Adicionar à Tela de Início.</p>}
    </section>}
    {typeof window !== 'undefined' && 'Notification' in window && <section className="glass-card p-5">
      <div className="flex items-center gap-3"><span className="rounded-xl bg-cyan/10 p-2.5 text-cyan"><Bell size={19}/></span><div className="min-w-0 flex-1"><h3 className="font-semibold text-white">Notificações</h3><p className="text-xs text-slate-500">Avisos das contas e tarefas pendentes.</p></div>
        <button type="button" role="switch" aria-checked={notificationsEnabled} onClick={async () => {
          if (notificationsEnabled) { onNotificationChange(false); onNotificationMessage(''); return }
          try {
            const permission = Notification.permission === 'default' ? await Notification.requestPermission() : Notification.permission
            if (permission === 'granted') { onNotificationChange(true); onNotificationMessage('') }
            else onNotificationMessage('Permissão de notificações não concedida.')
          } catch { onNotificationMessage('Não foi possível ativar as notificações neste navegador.') }
        }} className={`relative h-7 w-12 shrink-0 rounded-full transition ${notificationsEnabled ? 'bg-cyan' : 'bg-slate-700'}`}>
          <span className={`absolute top-1 h-5 w-5 rounded-full bg-white transition ${notificationsEnabled ? 'left-6' : 'left-1'}`}/>
        </button>
      </div>
      <p className="mt-3 text-xs text-slate-500">O aviso aparece quando você abre o aplicativo; não enviamos notificações em segundo plano.</p>
      {notificationMessage && <p className="mt-2 text-xs text-amber-300">{notificationMessage}</p>}
    </section>}
    <section className="glass-card p-5">
      <div className="flex items-center gap-3"><span className="rounded-xl bg-cyan/10 p-2.5 text-cyan"><Cloud size={19}/></span><div><h3 className="font-semibold text-white">Conta e sincronização</h3><p className="text-xs text-slate-500">Conta Google conectada</p></div></div>
      <div className="mt-4 flex flex-wrap items-center gap-4"><img src={user?.photoURL||'/logo.svg'} alt="" className="h-14 w-14 rounded-full border border-cyan/20 object-cover" onError={event=>{event.currentTarget.src='/logo.png'}}/><div className="min-w-0 flex-1"><h4 className="font-semibold text-white">{user?.displayName||'Conta Google'}</h4><p className="truncate text-xs text-slate-500">{user?.email}</p></div><button onClick={onLogout} className="secondary-button"><LogOut size={15}/> Sair da conta</button></div>
      <p className="mt-4 text-sm leading-6 text-slate-400">Seus dados são sincronizados com os membros da sua casa em tempo real.</p>
    </section>

    <section className="glass-card p-5">
      <div className="flex items-center gap-3"><span className="rounded-xl bg-cyan/10 p-2.5 text-cyan"><MapPin size={19}/></span><div><h3 className="font-semibold text-white">Cidade para estimativa de preços</h3><p className="text-xs text-slate-500">Compartilhada com esta casa.</p></div></div>
      <label className="field-label mt-4">Cidade e estado<input value={city||''} onChange={event=>onCityChange(event.target.value)} placeholder="Ex.: São Paulo, SP" className="field-input"/></label>
    </section>

    {showImport&&<section className="glass-card border border-cyan/20 p-5"><div className="flex items-center gap-3"><span className="rounded-xl bg-cyan/10 p-2.5 text-cyan"><CloudUpload size={19}/></span><div><h3 className="font-semibold text-white">Dados encontrados neste aparelho</h3><p className="text-xs text-slate-500">Importe os dados locais para esta casa.</p></div></div><p className="mt-3 text-sm leading-6 text-slate-400">A importação mescla os dados deste aparelho com os dados desta casa. O que já existe é mantido, e itens repetidos não são duplicados.</p><button disabled={importing} onClick={onImport} className="primary-button mt-4 disabled:opacity-60"><CloudUpload size={16}/>{importing?'Importando...':'Importar dados deste aparelho'}</button>{importMessage&&<p className="mt-3 text-xs text-slate-400">{importMessage}</p>}<p className="mt-2 text-xs text-slate-500">Os dados locais deste aparelho não são apagados.</p></section>}

    <section className="glass-card p-5"><div className="flex items-center gap-3"><span className="rounded-xl bg-violet-400/10 p-2.5 text-violet-300"><Image size={19}/></span><div><h3 className="font-semibold text-white">Logo do Nosso Lar Hub</h3><p className="text-xs text-slate-500">Arquivo vetorial em public/logo.svg.</p></div></div><p className="mt-3 text-sm text-slate-400">Identidade visual do aplicativo.</p></section>

    <section className="glass-card border-rose-400/10 p-5"><div className="flex items-center gap-3"><span className="rounded-xl bg-rose-400/10 p-2.5 text-rose-300"><RotateCcw size={19}/></span><div><h3 className="font-semibold text-white">Restaurar pastas iniciais</h3><p className="text-xs text-slate-500">Substitui as pastas e os itens atuais pelas pastas iniciais desta casa.</p></div></div><button onClick={()=>window.confirm('Tem certeza? As pastas e os itens desta casa serão substituídos pelas pastas iniciais.')&&onReset()} className="mt-4 inline-flex items-center gap-2 rounded-xl border border-rose-400/20 px-4 py-2.5 text-sm font-semibold text-rose-300 transition hover:bg-rose-400/10"><RotateCcw size={15}/> Restaurar dados</button></section>
    <div className="flex items-center gap-2 text-xs text-slate-600"><Info size={14}/> Nosso Lar Hub · Dados separados por casa</div>
  </div>
}
