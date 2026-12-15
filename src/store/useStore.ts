import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { supabase, type Transaction, type SavingsGoal, type UserProfile } from '../lib/supabase'
import { parseLocalDate } from '../lib/utils'

interface AppState {
  // User
  user: UserProfile | null
  session: any | null
  setUser: (user: UserProfile | null) => void
  setSession: (session: any | null) => void

  // Transactions
  transactions: Transaction[]
  isLoadingTransactions: boolean
  fetchTransactions: () => Promise<void>
  addTransaction: (tx: Omit<Transaction, 'id' | 'user_id' | 'created_at'>) => Promise<void>
  deleteTransaction: (id: string) => Promise<void>
  updateTransaction: (id: string, updates: Partial<Transaction>) => Promise<void>

  // Savings Goals
  goals: SavingsGoal[]
  isLoadingGoals: boolean
  fetchGoals: () => Promise<void>
  addGoal: (goal: Omit<SavingsGoal, 'id' | 'user_id' | 'created_at'>) => Promise<void>
  updateGoal: (id: string, updates: Partial<SavingsGoal>) => Promise<void>
  deleteGoal: (id: string) => Promise<void>
  addToGoal: (id: string, amount: number) => Promise<void>

  // Computed
  getBalance: () => number
  getTotalIncome: () => number
  getTotalExpense: () => number
  getExpensesByCategory: () => Record<string, number>
  getIncomeByCategory: () => Record<string, number>
  getMonthlyData: () => Array<{ month: string; income: number; expense: number }>

  // UI State
  showMoneyAnimation: boolean
  lastMoneyEvent: { type: 'income' | 'expense'; amount: number; id: number } | null
  triggerMoneyAnimation: (type: 'income' | 'expense', amount: number) => void
  selectedCategory: string | null
  setSelectedCategory: (category: string | null) => void
  dateRange: 'week' | 'month' | 'year' | 'all'
  setDateRange: (range: 'week' | 'month' | 'year' | 'all') => void
}

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      // User
      user: null,
      session: null,
      setUser: (user) => set({ user }),
      setSession: (session) => set({ session }),

      // Transactions
      transactions: [],
      isLoadingTransactions: false,
      fetchTransactions: async () => {
        const { data: { session }, error: sessionError } = await supabase.auth.getSession()
        if (sessionError) throw sessionError
        if (!session?.user) throw new Error('Your private workspace session has expired. Refresh the page to reconnect.')

        set({ isLoadingTransactions: true })
        try {
        const { data, error } = await supabase
          .from('transactions')
          .select('*')
          .eq('user_id', session.user.id)
          .order('date', { ascending: false })

        if (error) throw error
        set({ transactions: (data || []) as Transaction[] })
        } finally {
          set({ isLoadingTransactions: false })
        }
      },

      addTransaction: async (tx) => {
        const { triggerMoneyAnimation } = get()
        const { data: { session }, error: sessionError } = await supabase.auth.getSession()
        if (sessionError) throw sessionError
        if (!session?.user) throw new Error('Your private workspace session has expired. Refresh the page to reconnect.')

        const { data, error } = await supabase
          .from('transactions')
          .insert([{ ...tx, user_id: session.user.id }])
          .select()
          .single()

        if (error) throw error
        if (!data) throw new Error('The transaction was not returned by the database.')
        set((state) => ({ transactions: [data as Transaction, ...state.transactions] }))
        triggerMoneyAnimation(tx.type, tx.amount)
      },

      deleteTransaction: async (id) => {
        const { data: { session }, error: sessionError } = await supabase.auth.getSession()
        if (sessionError) throw sessionError
        if (!session?.user) throw new Error('Your private workspace session has expired. Refresh the page to reconnect.')

        const { error } = await supabase
          .from('transactions')
          .delete()
          .eq('id', id)
          .eq('user_id', session.user.id)

        if (error) throw error
        set((state) => ({ transactions: state.transactions.filter((t) => t.id !== id) }))
      },

      updateTransaction: async (id, updates) => {
        const { data: { session }, error: sessionError } = await supabase.auth.getSession()
        if (sessionError) throw sessionError
        if (!session?.user) throw new Error('Your private workspace session has expired. Refresh the page to reconnect.')

        const { data, error } = await supabase
          .from('transactions')
          .update(updates)
          .eq('id', id)
          .eq('user_id', session.user.id)
          .select()
          .single()

        if (error) throw error
        if (!data) throw new Error('The transaction could not be updated.')
        set((state) => ({ transactions: state.transactions.map((t) => (t.id === id ? (data as Transaction) : t)) }))
      },

      // Savings Goals
      goals: [],
      isLoadingGoals: false,
      fetchGoals: async () => {
        const { data: { session }, error: sessionError } = await supabase.auth.getSession()
        if (sessionError) throw sessionError
        if (!session?.user) throw new Error('Your private workspace session has expired. Refresh the page to reconnect.')

        set({ isLoadingGoals: true })
        try {
        const { data, error } = await supabase
          .from('savings_goals')
          .select('*')
          .eq('user_id', session.user.id)
          .order('created_at', { ascending: false })

        if (error) throw error
        set({ goals: (data || []) as SavingsGoal[] })
        } finally {
          set({ isLoadingGoals: false })
        }
      },

      addGoal: async (goal) => {
        const { data: { session }, error: sessionError } = await supabase.auth.getSession()
        if (sessionError) throw sessionError
        if (!session?.user) throw new Error('Your private workspace session has expired. Refresh the page to reconnect.')

        const { data, error } = await supabase
          .from('savings_goals')
          .insert([{ ...goal, user_id: session.user.id }])
          .select()
          .single()

        if (error) throw error
        if (!data) throw new Error('The savings goal was not returned by the database.')
        set((state) => ({ goals: [data as SavingsGoal, ...state.goals] }))
      },

      updateGoal: async (id, updates) => {
        const { data: { session }, error: sessionError } = await supabase.auth.getSession()
        if (sessionError) throw sessionError
        if (!session?.user) throw new Error('Your private workspace session has expired. Refresh the page to reconnect.')

        const { data, error } = await supabase
          .from('savings_goals')
          .update(updates)
          .eq('id', id)
          .eq('user_id', session.user.id)
          .select()
          .single()

        if (error) throw error
        if (!data) throw new Error('The savings goal could not be updated.')
        set((state) => ({ goals: state.goals.map((g) => (g.id === id ? (data as SavingsGoal) : g)) }))
      },

      deleteGoal: async (id) => {
        const { data: { session }, error: sessionError } = await supabase.auth.getSession()
        if (sessionError) throw sessionError
        if (!session?.user) throw new Error('Your private workspace session has expired. Refresh the page to reconnect.')

        const { error } = await supabase
          .from('savings_goals')
          .delete()
          .eq('id', id)
          .eq('user_id', session.user.id)

        if (error) throw error
        set((state) => ({ goals: state.goals.filter((g) => g.id !== id) }))
      },

      addToGoal: async (id, amount) => {
        const { goals } = get()
        const { data: { session }, error: sessionError } = await supabase.auth.getSession()
        if (sessionError) throw sessionError
        if (!session?.user) throw new Error('Your private workspace session has expired. Refresh the page to reconnect.')
        if (!Number.isFinite(amount) || amount <= 0) throw new Error('Enter an amount greater than zero.')

        const goal = goals.find((g) => g.id === id)
        if (!goal) throw new Error('This savings goal could not be found. Refresh the page and try again.')

        const newAmount = goal.current_amount + amount
        await get().updateGoal(id, { current_amount: newAmount })
      },

      // Computed
      getBalance: () => {
        const { transactions } = get()
        return transactions.reduce((acc, tx) => {
          return tx.type === 'income' ? acc + tx.amount : acc - tx.amount
        }, 0)
      },

      getTotalIncome: () => {
        const { transactions } = get()
        return transactions
          .filter((tx) => tx.type === 'income')
          .reduce((acc, tx) => acc + tx.amount, 0)
      },

      getTotalExpense: () => {
        const { transactions } = get()
        return transactions
          .filter((tx) => tx.type === 'expense')
          .reduce((acc, tx) => acc + tx.amount, 0)
      },

      getExpensesByCategory: () => {
        const { transactions } = get()
        const result: Record<string, number> = {}
        transactions
          .filter((tx) => tx.type === 'expense')
          .forEach((tx) => {
            result[tx.category_id] = (result[tx.category_id] || 0) + tx.amount
          })
        return result
      },

      getIncomeByCategory: () => {
        const { transactions } = get()
        const result: Record<string, number> = {}
        transactions
          .filter((tx) => tx.type === 'income')
          .forEach((tx) => {
            result[tx.category_id] = (result[tx.category_id] || 0) + tx.amount
          })
        return result
      },

      getMonthlyData: () => {
        const { transactions } = get()
        const monthlyMap: Record<string, { income: number; expense: number }> = {}

        transactions.forEach((tx) => {
          const date = parseLocalDate(tx.date)
          const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
          if (!monthlyMap[key]) {
            monthlyMap[key] = { income: 0, expense: 0 }
          }
          if (tx.type === 'income') {
            monthlyMap[key].income += tx.amount
          } else {
            monthlyMap[key].expense += tx.amount
          }
        })

        return Object.entries(monthlyMap)
          .sort(([a], [b]) => a.localeCompare(b))
          .slice(-12)
          .map(([month, data]) => ({
            month: new Date(`${month}-01`).toLocaleDateString('ar-EG', { month: 'short', year: '2-digit' }),
            ...data,
          }))
      },

      // UI State
      showMoneyAnimation: false,
      lastMoneyEvent: null,
      triggerMoneyAnimation: (type: 'income' | 'expense', amount: number) => {
        set({ showMoneyAnimation: true, lastMoneyEvent: { type, amount, id: Date.now() } })
        setTimeout(() => set({ showMoneyAnimation: false }), 2000)
      },

      selectedCategory: null,
      setSelectedCategory: (category) => set({ selectedCategory: category }),

      dateRange: 'month',
      setDateRange: (range) => set({ dateRange: range }),
    }),
    {
      name: 'money-tracker-storage',
      partialize: (state) => ({
        dateRange: state.dateRange,
        selectedCategory: state.selectedCategory,
      }),
    }
  )
)