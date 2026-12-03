import { useCallback, useEffect, useState } from 'react'
import { Calendar, RotateCcw, PlusCircle, XCircle } from 'react-feather'
import toast from 'react-hot-toast'
import { Card, CardHeader, CardBody } from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import { getUserPlanV3, retryJoiningStake, addRewardDays, cancelGrant } from '@/services/planV3'
import { formatDate } from '@/utils'

const fmt = (n) => Number(Number(n || 0).toFixed(6)).toLocaleString()

const JOINING_LABEL = { awaiting_stake: 'Not staked yet', staked: 'Staked' }

const JOINING_STYLE = {
  staked: 'text-emerald-400',
  awaiting_stake: 'text-amber-300',
  pending: 'text-amber-300',
  underpaid: 'text-rose-400',
  failed: 'text-rose-400',
}

const Stat = ({ label, value, className = '' }) => (
  <div className="p-3 rounded-xl bg-bw-surface border border-bw-border">
    <p className="text-xs text-bw-muted">{label}</p>
    <p className={`mt-1 font-semibold text-bw-text ${className}`}>{value}</p>
  </div>
)

/**
 * Plan V3 status and admin actions for one member.
 */
export default function PlanV3Card({ userId }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [days, setDays] = useState('')
  const [dailyAmount, setDailyAmount] = useState('')
  const [reason, setReason] = useState('')
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const { data: res } = await getUserPlanV3(userId)
      setData(res?.data || null)
    } catch {
      toast.error('Failed to load Plan V3 status')
    } finally {
      setLoading(false)
    }
  }, [userId])

  useEffect(() => {
    if (userId) load()
  }, [userId, load])

  const run = async (fn, okMsg) => {
    setBusy(true)
    try {
      const { data: res } = await fn()
      toast.success(res?.message || okMsg)
      await load()
      return true
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Action failed')
      return false
    } finally {
      setBusy(false)
    }
  }

  const onRetry = () => run(() => retryJoiningStake(userId), 'Retry started')

  const onAddDays = async () => {
    const body = { days: Number(days), reason: reason.trim() }
    if (dailyAmount !== '') body.dailyAmount = Number(dailyAmount)
    const done = await run(() => addRewardDays(userId, body), 'Earning days added')
    if (done) {
      setDays('')
      setDailyAmount('')
      setReason('')
    }
  }

  const onCancelGrant = async (grantId) => {
    if (reason.trim().length < 3) {
      toast.error('Write a reason first (at least 3 characters)')
      return
    }
    if (!window.confirm('Cancel the remaining days of this grant? Days already paid stay paid.')) return
    const done = await run(() => cancelGrant(grantId, { reason: reason.trim() }), 'Grant cancelled')
    if (done) setReason('')
  }

  const joining = data?.user?.planV3Joining
  const cap = data?.capping
  const w = data?.withdrawal

  return (
    <Card>
      <CardHeader
        title="Plan V3"
        subtitle="Joining stake, earning days, earning cap and withdrawals"
        actions={
          <Button size="sm" variant="secondary" onClick={load} disabled={loading}>
            <Calendar size={14} /> Refresh
          </Button>
        }
      />
      <CardBody className="space-y-5">
        {loading && <p className="text-sm text-bw-muted">Loading…</p>}

        {!loading && data && (
          <>
            <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
              <Stat
                label="Joining stake"
                value={JOINING_LABEL[joining?.status] || joining?.status || 'Before Plan V3'}
                className={JOINING_STYLE[joining?.status] || ''}
              />
              <Stat label="Registration paid" value={joining?.status ? `$${fmt(joining.paidFee)}` : '—'} />
              <Stat label="Days remaining" value={`${data.days?.remainingDays ?? 0} (${fmt(data.days?.remainingAmount)} BW)`} />
              <Stat label="Earned from days" value={`${fmt(data.days?.totalEarned)} BW`} />
              <Stat label="Earning cap" value={`${fmt(cap?.earned)} / ${fmt(cap?.capacity)} BW`} className={cap?.capped ? 'text-rose-400' : ''} />
              <Stat label="Staked" value={`${fmt(cap?.staked)} BW`} />
              <Stat label="Rank / share" value={w?.rank ? `Rank ${w.rank} · ${w.userPercentage}%` : 'No rank'} />
              <Stat label="Available to withdraw" value={`${fmt(w?.available)} BW`} />
              <Stat label="Locked income" value={`${fmt(w?.lockedIncome)} BW`} />
              <Stat label="Locked salary" value={`${fmt(w?.lockedSalary)} BW`} />
              <Stat label="Salary available" value={`${fmt(w?.salaryAvailable)} BW`} />
              <Stat label="Directs" value={w?.directs ?? 0} />
            </div>

            {joining?.status === 'failed' && (
              <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-sm">
                <span className="text-rose-200">Joining stake failed: {joining.lastError || 'on-chain stake not sent'}</span>
                <Button size="sm" onClick={onRetry} loading={busy}>
                  <RotateCcw size={14} /> Retry
                </Button>
              </div>
            )}

            <div className="p-4 rounded-xl bg-bw-surface border border-bw-border space-y-3">
              <p className="text-sm font-medium text-bw-text">Give earning days</p>
              <div className="flex flex-wrap gap-3">
                <input
                  type="number"
                  min="1"
                  max="365"
                  step="1"
                  placeholder="Days"
                  className="bw-input w-28 text-sm h-[36px]"
                  value={days}
                  onChange={(e) => setDays(e.target.value)}
                />
                <input
                  type="number"
                  min="0"
                  step="0.1"
                  placeholder="BW per day (default)"
                  className="bw-input w-48 text-sm h-[36px]"
                  value={dailyAmount}
                  onChange={(e) => setDailyAmount(e.target.value)}
                />
                <input
                  type="text"
                  placeholder="Reason (required)"
                  className="bw-input flex-1 min-w-[200px] text-sm h-[36px]"
                  value={reason}
                  maxLength={200}
                  onChange={(e) => setReason(e.target.value)}
                />
                <Button size="sm" onClick={onAddDays} loading={busy} disabled={!days || reason.trim().length < 3}>
                  <PlusCircle size={14} /> Add days
                </Button>
              </div>
              <p className="text-xs text-bw-muted">
                The reason is also used when cancelling a grant below. Every action is logged.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm min-w-[640px]">
                <thead>
                  <tr className="text-left text-xs text-bw-muted border-b border-bw-border">
                    <th className="px-3 py-2 font-medium">Given</th>
                    <th className="px-3 py-2 font-medium">From joining</th>
                    <th className="px-3 py-2 font-medium">Days paid</th>
                    <th className="px-3 py-2 font-medium">BW / day</th>
                    <th className="px-3 py-2 font-medium">Status</th>
                    <th className="px-3 py-2" />
                  </tr>
                </thead>
                <tbody>
                  {(data.grants || []).length === 0 && (
                    <tr><td colSpan={6} className="px-3 py-4 text-center text-bw-muted">No earning days yet</td></tr>
                  )}
                  {(data.grants || []).map((g) => (
                    <tr key={g._id} className="border-b border-bw-border last:border-0">
                      <td className="px-3 py-2 text-bw-muted whitespace-nowrap">{formatDate(g.createdAt)}</td>
                      <td className="px-3 py-2 text-bw-text">
                        {g.type === 'admin'
                          ? 'Admin grant'
                          : g.type === 'self'
                            ? 'Own joining'
                            : g.joinerId?.userName || g.joinerId?.email || '—'}
                        {g.isLegacySponsor && <span className="ml-2 text-xs text-amber-300">old member cap</span>}
                      </td>
                      <td className="px-3 py-2 text-bw-text">{g.daysPaid} / {g.daysTotal}</td>
                      <td className="px-3 py-2 text-bw-text">{fmt(g.dailyAmount)}</td>
                      <td className="px-3 py-2 text-bw-muted">{g.status}</td>
                      <td className="px-3 py-2 text-right">
                        {g.status === 'active' && (
                          <Button size="sm" variant="secondary" onClick={() => onCancelGrant(g._id)} disabled={busy}>
                            <XCircle size={14} /> Cancel
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="overflow-x-auto">
              <p className="text-sm font-medium text-bw-text mb-2">Plan V3 withdrawals</p>
              <table className="w-full text-sm min-w-[560px]">
                <thead>
                  <tr className="text-left text-xs text-bw-muted border-b border-bw-border">
                    <th className="px-3 py-2 font-medium">Date</th>
                    <th className="px-3 py-2 font-medium">Gross</th>
                    <th className="px-3 py-2 font-medium">To member</th>
                    <th className="px-3 py-2 font-medium">To salary pool</th>
                    <th className="px-3 py-2 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {(data.withdrawals || []).length === 0 && (
                    <tr><td colSpan={5} className="px-3 py-4 text-center text-bw-muted">No withdrawals yet</td></tr>
                  )}
                  {(data.withdrawals || []).map((x) => (
                    <tr key={x._id} className="border-b border-bw-border last:border-0">
                      <td className="px-3 py-2 text-bw-muted whitespace-nowrap">{formatDate(x.createdAt)}</td>
                      <td className="px-3 py-2 text-bw-text">{fmt(x.grossAmount)} BW</td>
                      <td className="px-3 py-2 text-bw-text">{fmt(x.amount)} BW ({x.payoutPercentage}%)</td>
                      <td className="px-3 py-2 text-bw-text">{fmt(x.salaryPoolAmount)} BW</td>
                      <td className="px-3 py-2 text-bw-muted">{x.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </CardBody>
    </Card>
  )
}
