'use client'

import { useStore } from '../../store/useStore'
import { formatCurrency } from '../../lib/utils'
import { Plus, Trash2, Edit2, CheckCircle, Target, House, CarFront, Plane, Laptop, Smartphone, GraduationCap, Gem, Umbrella, Gamepad2, Camera, Watch } from 'lucide-react'
import { Card } from '../ui/Card'
import { Button } from '../ui/Button'
import { Modal, ConfirmDialog } from '../ui/Modal'
import { GoalForm } from './GoalForm'
import { Input } from '../ui/Input'
import { cn } from '../../lib/utils'
import { useState } from 'react'

const GOAL_ICON_MAP = { target: Target, house: House, car: CarFront, plane: Plane, laptop: Laptop, smartphone: Smartphone, graduation: GraduationCap, gem: Gem, umbrella: Umbrella, gamepad: Gamepad2, camera: Camera, watch: Watch }

export function GoalsSection() {
  const { goals, addGoal, updateGoal, deleteGoal, addToGoal } = useStore()
  const [editingId, setEditingId] = useState<string | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null)
  const [addingToGoalId, setAddingToGoalId] = useState<string | null>(null)
  const [addAmount, setAddAmount] = useState('')

  const completedGoals = goals.filter(g => g.current_amount >= g.target_amount).length
  const totalTarget = goals.reduce((sum, g) => sum + g.target_amount, 0)
  const totalCurrent = goals.reduce((sum, g) => sum + g.current_amount, 0)
  const overallProgress = totalTarget > 0 ? (totalCurrent / totalTarget) * 100 : 0

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-text">Savings Goals</h2>
          <p className="text-text-muted text-sm">
            {goals.length} goals · {completedGoals} completed · {formatCurrency(totalCurrent)} من {formatCurrency(totalTarget)}
          </p>
        </div>
        <Button onClick={() => setShowForm(true)} className="gap-2">
          <Plus className="w-5 h-5" />
          New Goal
        </Button>
      </div>

      {/* Overall Progress */}
      {goals.length > 0 && (
        <Card className="card-entrance glass-gold" padding="lg">
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="text-text-muted text-sm">Overall Progress</p>
              <p className="text-3xl font-black text-gold-400 drop-shadow-[0_0_20px_rgba(245,197,66,0.4)]">
                {overallProgress.toFixed(1)}%
              </p>
            </div>
            <div className="w-24 h-24">
              <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90">
                <circle
                  cx="50"
                  cy="50"
                  r="45"
                  fill="none"
                  stroke="var(--color-border)"
                  strokeWidth="8"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="45"
                  fill="none"
                  stroke="url(#progressGradient)"
                  strokeWidth="8"
                  strokeDasharray={283}
                  strokeDashoffset={283 * (1 - overallProgress / 100)}
                  strokeLinecap="round"
                  className="progress-ring-circle"
                  style={{ filter: 'drop-shadow(0 0 8px rgba(245, 197, 66, 0.6))' }}
                />
                <defs>
                  <linearGradient id="progressGradient" x1="0" y1="0" x2="100" y2="0">
                    <stop offset="0%" stopColor="#f5c542" />
                    <stop offset="100%" stopColor="#22c55e" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="p-3 bg-surface/50 rounded-xl">
              <p className="text-2xl font-black text-green-400">{formatCurrency(totalCurrent)}</p>
              <p className="text-xs text-text-muted">Saved</p>
            </div>
            <div className="p-3 bg-surface/50 rounded-xl">
              <p className="text-2xl font-black text-gold-400">{formatCurrency(totalTarget)}</p>
              <p className="text-xs text-text-muted">Target</p>
            </div>
            <div className="p-3 bg-surface/50 rounded-xl">
              <p className="text-2xl font-black text-text">{formatCurrency(totalTarget - totalCurrent)}</p>
              <p className="text-xs text-text-muted">Remaining</p>
            </div>
          </div>
        </Card>
      )}

      {/* Goals Grid */}
      {goals.length === 0 ? (
        <Card className="text-center py-16 card-entrance">
          <Target className="mx-auto mb-4 h-12 w-12 text-green-300"/>
          <h3 className="text-xl font-semibold text-text mb-2">No goals yet</h3>
          <p className="text-text-muted mb-6">Create your first savings goal to start tracking progress.</p>
          <Button onClick={() => setShowForm(true)}>إنشاء New Goal</Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {goals.map((goal, index) => (
            <GoalCard
              key={goal.id}
              goal={goal}
              index={index}
              onEdit={() => setEditingId(goal.id)}
              onDelete={() => setDeleteConfirmId(goal.id)}
              onAddAmount={() => setAddingToGoalId(goal.id)}
            />
          ))}
        </div>
      )}

      {/* Add/Edit Goal Modal */}
      {(editingId || showForm) && (
        <Modal
          isOpen={true}
          onClose={() => {
            setEditingId(null)
            setShowForm(false)
          }}
          title={editingId ? 'تعديل Target' : 'New Savings Goal'}
          size="md"
        >
          <GoalForm
            initialData={editingId ? goals.find(g => g.id === editingId) : undefined}
            onSubmit={async (data) => {
              if (editingId) await updateGoal(editingId, data)
              else await addGoal(data)
              setEditingId(null)
              setShowForm(false)
            }}
            onCancel={() => {
              setEditingId(null)
              setShowForm(false)
            }}
          />
        </Modal>
      )}

      {/* Add Amount Modal */}
      {addingToGoalId && (
        <Modal
          isOpen={true}
          onClose={() => {
            setAddingToGoalId(null)
            setAddAmount('')
          }}
          title="Add to Goal"
          size="sm"
        >
          <div className="space-y-4">
            <div className="text-center">
              <p className="text-text-muted">How much would you like to add?</p>
              <Input
                type="number"
                step="0.01"
                min="0.01"
                placeholder="0.00"
                value={addAmount}
                onChange={(e) => setAddAmount(e.target.value)}
                className="text-3xl font-black text-center max-w-xs mx-auto"
                inputMode="decimal"
                autoFocus
              />
            </div>
            <div className="flex gap-3">
              <Button variant="secondary" onClick={() => {
                setAddingToGoalId(null)
                setAddAmount('')
              }} className="flex-1">
                Cancel
              </Button>
              <Button
                variant="primary"
                onClick={async () => {
                  const amount = Number(addAmount)
                  if (Number.isFinite(amount) && amount > 0 && addingToGoalId) {
                    try {
                      await addToGoal(addingToGoalId, amount)
                      setAddingToGoalId(null)
                      setAddAmount('')
                    } catch (error) {
                      window.alert(error instanceof Error ? error.message : 'Unable to add funds to this goal.')
                    }
                  }
                }}
                className="flex-1"
              >
                Add Funds
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={!!deleteConfirmId}
        onClose={() => setDeleteConfirmId(null)}
        onConfirm={async () => {
          try {
            await deleteGoal(deleteConfirmId!)
            setDeleteConfirmId(null)
          } catch (error) {
            window.alert(error instanceof Error ? error.message : 'Unable to delete this goal.')
          }
        }}
        title="Delete Target"
        message="هل أنت متأكد من Delete هذا Target؟ سيتم فقد كل التقدم المحرز."
        confirmText="Delete"
        variant="danger"
      />
    </div>
  )
}

function GoalCard({
  goal,
  index,
  onEdit,
  onDelete,
  onAddAmount,
}: {
  goal: any
  index: number
  onEdit: () => void
  onDelete: () => void
  onAddAmount: () => void
}) {
  const progress = goal.target_amount > 0 ? (goal.current_amount / goal.target_amount) * 100 : 0
  const isCompleted = goal.current_amount >= goal.target_amount
  const remaining = Math.max(0, goal.target_amount - goal.current_amount)
  const GoalIcon = GOAL_ICON_MAP[goal.icon as keyof typeof GOAL_ICON_MAP] || Target

  return (
    <Card
      className={cn(
        'goal-card card-entrance relative overflow-hidden',
        isCompleted && 'completed'
      )}
      padding="lg"
      style={{ animationDelay: `${index * 0.1}s` }}
    >
      {/* Progress Ring */}
      <div className="relative mb-6">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl"
              style={{ background: `linear-gradient(135deg, ${goal.color}20, ${goal.color}40)` }}
            >
              <GoalIcon className="h-6 w-6" style={{color:goal.color}}/>
            </div>
            <div>
              <h3 className="font-semibold text-text">{goal.name}</h3>
              <p className="text-xs text-text-muted">
                {goal.target_date ? `Target: ${new Date(goal.target_date).toLocaleDateString('en-US')}` : 'No target date'}
              </p>
            </div>
          </div>
          {isCompleted && (
            <div className="flex items-center gap-1 text-green-400">
              <CheckCircle className="w-5 h-5" />
              <span className="text-sm font-semibold">Completed</span>
            </div>
          )}
        </div>

        <div className="relative w-full max-w-xs mx-auto">
          <svg viewBox="0 0 100 100" className="w-full h-auto transform -rotate-90">
            <circle
              cx="50"
              cy="50"
              r="42"
              fill="none"
              stroke="var(--color-border)"
              strokeWidth="7"
            />
            <circle
              cx="50"
              cy="50"
              r="42"
              fill="none"
              stroke={isCompleted ? 'var(--color-green)' : `url(#goalGradient${goal.id})`}
              strokeWidth={7}
              strokeDasharray={264}
              strokeDashoffset={264 * (1 - Math.min(progress, 100) / 100)}
              strokeLinecap="round"
              className="progress-ring-circle"
              style={{
                filter: isCompleted
                  ? 'drop-shadow(0 0 8px rgba(34, 197, 94, 0.6))'
                  : `drop-shadow(0 0 8px ${goal.color}80)`,
              }}
            />
            <defs>
              <linearGradient id={`goalGradient${goal.id}`} x1="0" y1="0" x2="100" y2="0">
                <stop offset="0%" stopColor={goal.color} />
                <stop offset="100%" stopColor={goal.color} stopOpacity="0.6" />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-2xl font-black text-text">{progress.toFixed(0)}%</span>
            <span className="text-xs text-text-muted">{formatCurrency(goal.current_amount)} / {formatCurrency(goal.target_amount)}</span>
          </div>
        </div>
      </div>

      {/* Amount Details */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="p-3 bg-surface/50 rounded-xl text-center">
          <p className="text-xs text-text-muted">Saved</p>
          <p className="text-lg font-black text-green-400">{formatCurrency(goal.current_amount)}</p>
        </div>
        <div className="p-3 bg-surface/50 rounded-xl text-center">
          <p className="text-xs text-text-muted">Remaining</p>
          <p className="text-lg font-black text-text">{formatCurrency(remaining)}</p>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        <Button
          variant={isCompleted ? 'secondary' : 'primary'}
          onClick={onAddAmount}
          disabled={isCompleted}
          className="flex-1 gap-1"
        >
          {isCompleted ? 'مكتمل' : '+ Add Funds مبلغ'}
        </Button>
        <Button variant="ghost" size="sm" onClick={onEdit} className="p-2">
          <Edit2 className="w-4 h-4" />
        </Button>
        <Button variant="ghost" size="sm" onClick={onDelete} className="p-2 text-red-400 hover:bg-red-500/10">
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>
    </Card>
  )
}