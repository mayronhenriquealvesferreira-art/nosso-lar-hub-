const localDatePart = value => {
  if (!value) return ''
  const raw = String(value)
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw
  const date = new Date(raw)
  if (Number.isNaN(date.getTime())) return ''
  return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`
}

export function getMonthSpend(folders = [], accounts = [], month) {
  const folderSpend = new Map()
  for (const folder of folders) {
    const total = (folder.items || []).filter(item => item.status === 'bought' && localDatePart(item.boughtAt || item.updatedAt || item.createdAt).startsWith(month))
      .reduce((sum, item) => sum + Number(item.paidAmount ?? (Number(item.quantity || 0) * Number(item.price || 0))), 0)
    folderSpend.set(`folder:${folder.id}`, total)
  }
  const accountSpend = accounts.filter(account => account.status === 'paid' && localDatePart(account.paidAt || account.dueDate).startsWith(month))
    .reduce((sum, account) => sum + Number(account.amount || 0), 0)
  return { folderSpend, accountSpend }
}

export function buildBudgetSummary(folders = [], accounts = [], budget = {}, month) {
  const { folderSpend, accountSpend } = getMonthSpend(folders, accounts, month)
  const categories = [
    ...folders.map(folder => ({ id: `folder:${folder.id}`, name: folder.name, spent: folderSpend.get(`folder:${folder.id}`) || 0 })),
    { id: 'accounts', name: 'Contas', spent: accountSpend },
    { id: 'trips', name: 'Viagens', spent: 0 },
    { id: 'christmas', name: 'Natal', spent: 0 },
    { id: 'wishes', name: 'Desejos', spent: 0 },
  ].map(category => ({ ...category, limit: Math.max(0, Number(budget.categoryLimits?.[category.id] || 0)), percent: Number(budget.categoryLimits?.[category.id] || 0) > 0 ? category.spent / Number(budget.categoryLimits[category.id]) * 100 : 0 }))
  const totalSpent = categories.reduce((sum, category) => sum + category.spent, 0)
  const generalLimit = Math.max(0, Number(budget.generalLimit || 0))
  return { categories, totalSpent, generalLimit, generalPercent: generalLimit > 0 ? totalSpent / generalLimit * 100 : 0, exceeded: categories.filter(category => category.limit > 0 && category.spent > category.limit) }
}
