import { useCallback, useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { RefreshCw } from 'react-feather'
import toast from 'react-hot-toast'
import { Card, CardHeader, CardBody } from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import PageHeader from '@/components/ui/PageHeader'
import { getJoiningIssues, getPayoutReport } from '@/services/planV3'
import { formatDate } from '@/utils'
import { fadeInUp } from '@/animations'

const fmt = (n) => Number(Number(n || 0).toFixed(6)).toLocaleString()

const STATUS_FILTERS = [
  { value: '', label: 'All' },
  { value: 'awaiting_stake', label: 'Not staked yet' },
  { value: 'underpaid', label: 'Underpaid' },
  { value: 'failed', label: 'Failed' },
  { value: 'pending', label: 'Pending' },
]

export default function PlanReports() {
  const [report, setReport] = useState(null)
  const [issues, setIssues] = useState([])
  const [status, setStatus] = useState('')
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const [r, i] = await Promise.all([getPayoutReport(30), getJoiningIssues(status || undefined)])
      setReport(r?.data?.data || null)
      setIssues(i?.data?.data || [])
    } catch {
      toast.error('Failed to load Plan V3 reports')
    } finally {
      setLoading(false)
    }
  }, [status])

  useEffect(() => {
    load()
  }, [load])

  return (
    <motion.div {...fadeInUp} className="space-y-4">
      <PageHeader
        title="Plan Reports"
        subtitle="Daily earning-day payouts and joining stakes that need attention"
        actions={
          <Button size="sm" variant="secondary" onClick={load} loading={loading}>
            <RefreshCw size={14} /> Refresh
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardBody>
            <p className="text-xs text-bw-muted">Active earning grants</p>
            <p className="mt-1 text-2xl font-semibold text-bw-text">{report?.activeGrants ?? '—'}</p>
          </CardBody>
        </Card>
        <Card>
          <CardBody>
            <p className="text-xs text-bw-muted">Withdrawals waiting to settle</p>
            <p className="mt-1 text-2xl font-semibold text-bw-text">{report?.pendingWithdrawals ?? '—'}</p>
          </CardBody>
        </Card>
        <Card>
          <CardBody>
            <p className="text-xs text-bw-muted">Paid in the last 30 days</p>
            <p className="mt-1 text-2xl font-semibold text-emerald-400">
              {fmt((report?.rows || []).reduce((s, r) => s + r.total, 0))} BW
            </p>
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardHeader title="Daily Payouts" subtitle="Earning-day rewards paid per day, newest first" />
        <CardBody className="p-0 overflow-x-auto">
          <table className="w-full text-sm min-w-[480px]">
            <thead>
              <tr className="text-left text-xs text-bw-muted border-b border-bw-border">
                <th className="px-5 py-3 font-medium">Day</th>
                <th className="px-5 py-3 font-medium">Members paid</th>
                <th className="px-5 py-3 font-medium text-right">Total (BW)</th>
              </tr>
            </thead>
            <tbody>
              {(report?.rows || []).length === 0 && (
                <tr><td colSpan={3} className="px-5 py-6 text-center text-bw-muted">No payouts yet</td></tr>
              )}
              {(report?.rows || []).map((r) => (
                <tr key={r.day} className="border-b border-bw-border last:border-0">
                  <td className="px-5 py-3 text-bw-text">{r.day}</td>
                  <td className="px-5 py-3 text-bw-text">{r.sponsors}</td>
                  <td className="px-5 py-3 text-right font-semibold text-emerald-400">{fmt(r.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardBody>
      </Card>

      <Card>
        <CardHeader
          title="Joining Stakes Needing Attention"
          subtitle="Not staked yet: registered ($5) but has not staked 50 BW from their wallet, so earns nothing yet"
          actions={
            <select className="bw-input text-sm h-[36px]" value={status} onChange={(e) => setStatus(e.target.value)}>
              {STATUS_FILTERS.map((f) => (
                <option key={f.value} value={f.value}>{f.label}</option>
              ))}
            </select>
          }
        />
        <CardBody className="p-0 overflow-x-auto">
          <table className="w-full text-sm min-w-[720px]">
            <thead>
              <tr className="text-left text-xs text-bw-muted border-b border-bw-border">
                <th className="px-5 py-3 font-medium">Member</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium">Registration paid</th>
                <th className="px-5 py-3 font-medium">Attempts</th>
                <th className="px-5 py-3 font-medium">Last error</th>
                <th className="px-5 py-3 font-medium">Updated</th>
              </tr>
            </thead>
            <tbody>
              {issues.length === 0 && (
                <tr><td colSpan={6} className="px-5 py-6 text-center text-bw-muted">Nothing needs attention</td></tr>
              )}
              {issues.map((u) => (
                <tr key={u._id} className="border-b border-bw-border last:border-0">
                  <td className="px-5 py-3">
                    <Link to={`/users/user-details/${u._id}`} className="text-bw-primary hover:underline">
                      {u.userName || u.email}
                    </Link>
                  </td>
                  <td className="px-5 py-3 text-bw-text">{u.planV3Joining?.status}</td>
                  <td className="px-5 py-3 text-bw-text">
                    ${fmt(u.planV3Joining?.paidFee)}
                  </td>
                  <td className="px-5 py-3 text-bw-text">{u.planV3Joining?.attempts ?? 0}</td>
                  <td className="px-5 py-3 text-bw-muted">{u.planV3Joining?.lastError || '—'}</td>
                  <td className="px-5 py-3 text-bw-muted whitespace-nowrap">{formatDate(u.planV3Joining?.updatedAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardBody>
      </Card>
    </motion.div>
  )
}
