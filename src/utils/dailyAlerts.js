const localDateKey = date => `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`

export function formatLocalDate(value) {
  if (!value) return 'Data não informada'
  const [year, month, day] = String(value).slice(0, 10).split('-').map(Number)
  if (!year || !month || !day) return 'Data não informada'
  return new Date(year, month - 1, day).toLocaleDateString('pt-BR')
}

export function getDailyAlerts(accounts = [], tasks = [], now = new Date()) {
  const today = localDateKey(now)
  const limit = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 3)
  const lastDay = localDateKey(limit)
  const overdueAccounts = accounts.filter(account => account.status !== 'paid' && account.dueDate && account.dueDate < today).sort((a, b) => a.dueDate.localeCompare(b.dueDate))
  const upcomingAccounts = accounts.filter(account => account.status !== 'paid' && account.dueDate && account.dueDate >= today && account.dueDate <= lastDay).sort((a, b) => a.dueDate.localeCompare(b.dueDate))
  const seenTaskIds = new Set()
  const dueTasks = tasks.filter(task => {
    if (task.completed || !task.date || task.date > today) return false
    const taskKey = task.recurrenceId || task.id
    if (taskKey) {
      if (seenTaskIds.has(taskKey)) return false
      seenTaskIds.add(taskKey)
    }
    return true
  }).sort((a, b) => a.date.localeCompare(b.date))
  return { overdueAccounts, upcomingAccounts, dueTasks, total: overdueAccounts.length + upcomingAccounts.length + dueTasks.length, today }
}

export function getDailyAlertSummary(alerts) {
  const parts = []
  if (alerts.overdueAccounts.length) parts.push(`${alerts.overdueAccounts.length} ${alerts.overdueAccounts.length === 1 ? 'conta atrasada' : 'contas atrasadas'}`)
  if (alerts.upcomingAccounts.length) parts.push(`${alerts.upcomingAccounts.length} ${alerts.upcomingAccounts.length === 1 ? 'conta vencendo' : 'contas vencendo'}`)
  if (alerts.dueTasks.length) parts.push(`${alerts.dueTasks.length} ${alerts.dueTasks.length === 1 ? 'tarefa hoje ou atrasada' : 'tarefas hoje ou atrasadas'}`)
  return parts.join(' · ')
}
