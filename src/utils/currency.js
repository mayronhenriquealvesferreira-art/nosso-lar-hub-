export const formatCurrency = (value) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(Number(value) || 0)
export const getItemTotal = (item) => (Number(item.quantity) || 0) * (Number(item.price) || 0)
export const getPendingTotal = (items = []) => items.filter((item) => item.status === 'pending').reduce((sum, item) => sum + getItemTotal(item), 0)
export const getFolderPendingTotal = (folder) => getPendingTotal(folder.items || [])
