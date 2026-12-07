import { useState } from 'react'
import { Sparkles } from 'lucide-react'
import { estimatePrice } from '../utils/priceEstimator'
import BottomSheet from './BottomSheet'

const localDate = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10) }
const empty = { name: '', quantity: '1', price: '', link: '', responsible: 'Eu', status: 'pending', paidAmount: '', boughtAt: localDate() }

export default function ItemForm({ initialItem, onSave, onClose, city = '' }) {
  const [form, setForm] = useState(initialItem ? { ...initialItem, quantity: String(initialItem.quantity), price: String(initialItem.price), paidAmount: String(initialItem.paidAmount ?? (initialItem.status === 'bought' ? Number(initialItem.quantity) * Number(initialItem.price) : '')), boughtAt: (initialItem.boughtAt || localDate()).slice(0, 10) } : empty)
  const [error, setError] = useState('')
  const [estimate, setEstimate] = useState(null)
  const [estimating, setEstimating] = useState(false)
  const [estimateError, setEstimateError] = useState('')
  const [saving, setSaving] = useState(false)
  const update = (field, value) => setForm(current => ({ ...current, [field]: value }))
  const runEstimate = async () => {
    setEstimating(true); setEstimate(null); setEstimateError('')
    try {
      const result = await estimatePrice(form.name, form.quantity, city, form.link)
      setForm(current => ({ ...current, price: String(result.average) }))
      setEstimate(result)
    } catch (err) {
      setEstimateError(err.message || 'Não foi possível estimar o preço. Informe o valor manualmente.')
    } finally { setEstimating(false) }
  }
  const submit = async event => {
    event.preventDefault()
    if (!form.name.trim()) return setError('Informe o nome do item.')
    if (!(Number(form.quantity) > 0)) return setError('A quantidade deve ser maior que zero.')
    if (form.price === '' || !Number.isFinite(Number(form.price)) || Number(form.price) < 0) return setError('Informe um preço estimado válido.')
    if (form.link && !form.link.startsWith('http://') && !form.link.startsWith('https://')) return setError('O link deve começar com http:// ou https://.')
    setSaving(true)
    setError('')
    try {
      await onSave({ ...form, name: form.name.trim(), quantity: Number(form.quantity), price: Number(form.price), paidAmount: form.status === 'bought' ? (form.paidAmount === '' ? Number(form.quantity) * Number(form.price) : Number(form.paidAmount)) : null, boughtAt: form.status === 'bought' ? (form.boughtAt || localDate()) : null })
    } catch (saveError) {
      setError(saveError.message || 'Não foi possível salvar o item. Verifique sua conexão e tente novamente.')
    } finally { setSaving(false) }
  }

  return <BottomSheet title={initialItem ? 'Editar item' : 'Adicionar item'} eyebrow={initialItem ? 'Atualizar registro' : 'Novo registro'} onClose={onClose} onSubmit={submit} submitLabel={saving ? "Salvando..." : "Salvar item"} submitDisabled={saving}>
    <div className="space-y-4">
      <label className="field-label">Nome do item<input autoFocus value={form.name} onChange={event => update('name', event.target.value)} placeholder="Ex.: Tinta para parede" className="field-input"/></label>
      <div className="grid grid-cols-2 gap-3">
        <label className="field-label">Quantidade<input type="number" min="0.01" step="0.01" value={form.quantity} onChange={event => update('quantity', event.target.value)} className="field-input"/></label>
        <label className="field-label">Preço por unidade (R$)<input type="number" min="0" step="0.01" value={form.price} onChange={event => update('price', event.target.value)} placeholder="0,00" className="field-input"/><button type="button" onClick={runEstimate} disabled={estimating || (!form.name.trim() && !form.link.trim())} className="secondary-button mt-2 w-full"><Sparkles size={14}/>{estimating ? 'Estimando...' : 'Estimar preço'}</button>{estimate && <p className="mt-2 text-xs text-cyan">Média sugerida: {estimate.averageLabel} por unidade · Faixa: {estimate.minLabel} a {estimate.maxLabel}. Valor estimado, confirme antes de comprar.</p>}{estimateError && <p role="alert" className="mt-2 text-xs text-rose-300">{estimateError} O campo de preço continua disponível para edição manual.</p>}</label>
      </div>
      <label className="field-label">Link de referência <span className="font-normal normal-case text-slate-600">(opcional)</span><input type="url" value={form.link} onChange={event => update('link', event.target.value)} placeholder="https://..." className="field-input"/></label>
      <div className="grid grid-cols-2 gap-3">
        <label className="field-label">Responsável<select value={form.responsible} onChange={event => update('responsible', event.target.value)} className="field-input"><option>Eu</option><option>Esposa</option></select></label>
        <label className="field-label">Status<select value={form.status} onChange={event => { update('status', event.target.value); if (event.target.value === 'bought' && !form.paidAmount) update('paidAmount', String(Number(form.quantity) * Number(form.price))) }} className="field-input"><option value="pending">Pendente</option><option value="bought">Comprado</option></select></label>
      </div>
      {form.status === 'bought' && <div className="grid grid-cols-2 gap-3 rounded-2xl border border-emerald-400/20 bg-emerald-400/[0.05] p-3"><label className="field-label">Valor pago (R$)<input type="number" min="0" step="0.01" value={form.paidAmount} onChange={event => update('paidAmount', event.target.value)} className="field-input"/></label><label className="field-label">Data da compra<input type="date" value={form.boughtAt} onChange={event => update('boughtAt', event.target.value)} className="field-input"/></label></div>}
      <p className="text-xs text-amber-300">Valor estimado, confirme antes de comprar.</p>
      {error && <p role="alert" className="rounded-lg border border-rose-400/20 bg-rose-400/10 p-3 text-sm text-rose-300">{error}</p>}
    </div>
  </BottomSheet>
}
