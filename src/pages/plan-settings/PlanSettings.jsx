import { useCallback, useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Save, Info } from 'react-feather'
import toast from 'react-hot-toast'
import { Card, CardHeader, CardBody } from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import PageHeader from '@/components/ui/PageHeader'
import ConfirmModal from '@/components/ui/ConfirmModal'
import { getPlanSettings, updatePlanSettings, getPlanSettingsHistory } from '@/services/planV3'
import { fadeInUp } from '@/animations'

const FIELDS = [
  {
    name: 'joiningStake',
    label: 'Joining Stake',
    unit: 'BW',
    step: '1',
    help: 'BW every new member stakes at registration. Locked for life.',
  },
  {
    name: 'dailyRewardPercentage',
    label: 'Daily Income',
    unit: '%',
    step: '0.1',
    help: "Share of the new joiner's stake the sponsor receives for each earning day.",
  },
  {
    name: 'cappingPercentage',
    label: 'Earning Cap',
    unit: '%',
    step: '1',
    help: 'Most a member can earn (earning days + salary) as % of their stake. Then they must stake again.',
  },
]

const RANKS = [1, 2, 3, 4, 5, 6, 7]

const toForm = (config) => ({
  joiningStake: String(config?.joiningStake ?? ''),
  dailyRewardPercentage: String(config?.dailyRewardPercentage ?? ''),
  daysPerJoining: String(config?.daysPerJoining ?? ''),
  cappingPercentage: String(config?.cappingPercentage ?? ''),
  rankUserPercentages: RANKS.map((r) => String(config?.rankUserPercentages?.[r - 1] ?? '')),
  rankDays: RANKS.map((r) => String(config?.rankDays?.[r - 1] ?? '')),
})

const fmt = (n) => Number(Number(n || 0).toFixed(6)).toLocaleString()
const fmtValue = (v, field) =>
  Array.isArray(v) ? v.map((n) => `${fmt(n)}${field === 'rankDays' ? '' : '%'}`).join(' / ') : fmt(v)

export default function PlanSettings() {
  const [saved, setSaved] = useState(null)
  const [form, setForm] = useState(toForm(null))
  const [limits, setLimits] = useState(null)
  const [planEnabled, setPlanEnabled] = useState(false)
  const [history, setHistory] = useState([])
  const [reason, setReason] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)

  const apply = (data) => {
    setSaved(data?.config || null)
    setForm(toForm(data?.config))
    setLimits(data?.limits || null)
    setPlanEnabled(Boolean(data?.planEnabled))
  }

  const loadHistory = useCallback(() => {
    getPlanSettingsHistory()
      .then(({ data }) => setHistory(data?.data || []))
      .catch(() => {})
  }, [])

  useEffect(() => {
    getPlanSettings()
      .then(({ data }) => apply(data?.data))
      .catch(() => toast.error('Failed to load plan settings'))
      .finally(() => setLoading(false))
    loadHistory()
  }, [loadHistory])

  const preview = useMemo(() => {
    const stake = Number(form.joiningStake) || 0
    const pct = Number(form.dailyRewardPercentage) || 0
    const daily = (stake * pct) / 100
    return { daily }
  }, [form])

  const changed = useMemo(
    () => FIELDS.filter((f) => saved && Number(form[f.name]) !== Number(saved[f.name])),
    [form, saved]
  )
  const rankChanged = useMemo(
    () =>
      Boolean(saved) &&
      RANKS.some((r) => Number(form.rankUserPercentages[r - 1]) !== Number(saved.rankUserPercentages?.[r - 1])),
    [form, saved]
  )
  const rankDaysChanged = useMemo(
    () => Boolean(saved) && RANKS.some((r) => Number(form.rankDays[r - 1]) !== Number(saved.rankDays?.[r - 1])),
    [form, saved]
  )
  const hasChanges = changed.length > 0 || rankChanged || rankDaysChanged

  const setRankDays = (rank, value) =>
    setForm((prev) => ({
      ...prev,
      rankDays: prev.rankDays.map((v, i) => (i === rank - 1 ? value : v)),
    }))

  const setRankPct = (rank, value) =>
    setForm((prev) => ({
      ...prev,
      rankUserPercentages: prev.rankUserPercentages.map((v, i) => (i === rank - 1 ? value : v)),
    }))

  const validate = () => {
    for (const f of FIELDS) {
      const n = Number(form[f.name])
      const lim = limits?.[f.name]
      if (form[f.name] === '' || !Number.isFinite(n)) return `${f.label} must be a number`
      if (lim?.integer && !Number.isInteger(n)) return `${f.label} must be a whole number`
      if (lim && (n < lim.min || n > lim.max)) return `${f.label} must be between ${lim.min} and ${lim.max}`
    }
    const rankLim = limits?.rankUserPercentage
    for (const r of RANKS) {
      const raw = form.rankUserPercentages[r - 1]
      const n = Number(raw)
      if (raw === '' || !Number.isFinite(n)) return `Rank ${r} share must be a number`
      if (rankLim && (n < rankLim.min || n > rankLim.max)) {
        return `Rank ${r} share must be between ${rankLim.min} and ${rankLim.max}%`
      }
    }
    const daysLim = limits?.rankDays
    for (const r of RANKS) {
      const raw = form.rankDays[r - 1]
      const n = Number(raw)
      if (raw === '' || !Number.isInteger(n)) return `Rank ${r} days must be a whole number`
      if (daysLim && (n < daysLim.min || n > daysLim.max)) {
        return `Rank ${r} days must be between ${daysLim.min} and ${daysLim.max}`
      }
    }
    if (!hasChanges) return 'Nothing has changed'
    return null
  }

  const askSave = () => {
    const error = validate()
    if (error) {
      toast.error(error)
      return
    }
    setConfirmOpen(true)
  }

  const save = async () => {
    setSaving(true)
    try {
      const body = { reason: reason.trim() }
      for (const f of changed) body[f.name] = Number(form[f.name])
      if (rankChanged) body.rankUserPercentages = form.rankUserPercentages.map(Number)
      if (rankDaysChanged) body.rankDays = form.rankDays.map(Number)
      const { data } = await updatePlanSettings(body)
      apply(data?.data)
      setReason('')
      setConfirmOpen(false)
      toast.success(data?.message || 'Plan settings updated')
      loadHistory()
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update plan settings')
    } finally {
      setSaving(false)
    }
  }

  const confirmMessage = [
    ...changed.map((f) => `${f.label}: ${fmt(saved?.[f.name])} → ${fmt(form[f.name])} ${f.unit}`),
    ...(rankChanged
      ? RANKS.filter((r) => Number(form.rankUserPercentages[r - 1]) !== Number(saved?.rankUserPercentages?.[r - 1]))
          .map((r) => `Rank ${r} share: ${fmt(saved?.rankUserPercentages?.[r - 1])}% → ${fmt(form.rankUserPercentages[r - 1])}%`)
      : []),
    ...(rankDaysChanged
      ? RANKS.filter((r) => Number(form.rankDays[r - 1]) !== Number(saved?.rankDays?.[r - 1]))
          .map((r) => `Rank ${r} days: ${fmt(saved?.rankDays?.[r - 1])} → ${fmt(form.rankDays[r - 1])}`)
      : []),
  ].join(' · ')

  return (
    <motion.div {...fadeInUp} className="space-y-4">
      <PageHeader
        title="Plan Settings"
        subtitle="Joining stake, daily income and earning days for the new plan"
        actions={
          <Button size="sm" onClick={askSave} loading={saving} disabled={loading || !hasChanges}>
            <Save size={14} /> Save Changes
          </Button>
        }
      />

      <div className="flex items-start gap-2 p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-sm text-amber-200">
        <Info size={16} className="mt-0.5 flex-shrink-0" />
        <div className="space-y-1">
          <p>
            Changes apply to <span className="font-semibold">new joinings only</span>. Earning days a
            member already has keep the values they were earned with.
          </p>
          <p>
            Members stake the joining amount from their own wallet, so it must stay inside the smart
            contract&apos;s minimum and maximum stake limits.
          </p>
          {!planEnabled && (
            <p className="font-semibold">The new plan is not live yet. Values saved now apply once it goes live.</p>
          )}
        </div>
      </div>

      <Card>
        <CardHeader title="Plan Values" subtitle="Saved values are used immediately for new joinings" />
        <CardBody className="space-y-5">
          {FIELDS.map((f) => {
            const lim = limits?.[f.name]
            const isChanged = changed.some((c) => c.name === f.name)
            return (
              <div key={f.name} className="grid gap-2 sm:grid-cols-[220px_1fr] sm:items-center">
                <div>
                  <p className="text-sm font-medium text-bw-text">{f.label}</p>
                  <p className="text-xs text-bw-muted">{f.help}</p>
                </div>
                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    min={lim?.min}
                    max={lim?.max}
                    step={f.step}
                    className="bw-input w-40 text-sm h-[36px]"
                    value={form[f.name]}
                    disabled={loading}
                    onChange={(e) => setForm((prev) => ({ ...prev, [f.name]: e.target.value }))}
                  />
                  <span className="text-sm text-bw-muted">{f.unit}</span>
                  {isChanged && (
                    <span className="text-xs text-amber-300">was {fmt(saved?.[f.name])}</span>
                  )}
                </div>
              </div>
            )
          })}

          <div className="grid gap-2 sm:grid-cols-[220px_1fr] sm:items-center">
            <p className="text-sm font-medium text-bw-text">Reason (optional)</p>
            <input
              type="text"
              className="bw-input text-sm h-[36px]"
              placeholder="Why is this changing?"
              value={reason}
              maxLength={200}
              onChange={(e) => setReason(e.target.value)}
            />
          </div>

          <div className="p-4 rounded-xl bg-bw-surface border border-bw-border text-sm">
            <p className="text-bw-muted">For each direct joining or direct restake, the sponsor receives:</p>
            <p className="mt-1 text-bw-text">
              <span className="font-semibold text-emerald-400">{fmt(preview.daily)} BW</span> per day × the days for
              their rank (table below). The new member gets no days of their own.
            </p>
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardHeader
          title="Rank Settings"
          subtitle="Earning days per direct joining / restake, and the member's share of each withdrawal (the rest goes to the salary pool)"
        />
        <CardBody className="p-0 overflow-x-auto">
          <table className="w-full text-sm min-w-[640px]">
            <thead>
              <tr className="text-left text-xs text-bw-muted border-b border-bw-border">
                <th className="px-5 py-3 font-medium">Rank</th>
                <th className="px-5 py-3 font-medium">Earning Days</th>
                <th className="px-5 py-3 font-medium">Member Receives</th>
                <th className="px-5 py-3 font-medium text-right">To Salary Pool</th>
              </tr>
            </thead>
            <tbody>
              {RANKS.map((r) => {
                const value = form.rankUserPercentages[r - 1]
                const pool = 100 - (Number(value) || 0)
                const isChanged = saved && Number(value) !== Number(saved.rankUserPercentages?.[r - 1])
                return (
                  <tr key={r} className="border-b border-bw-border last:border-0">
                    <td className="px-5 py-3 font-medium text-bw-text">Rank {r}</td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min={limits?.rankDays?.min ?? 1}
                          max={limits?.rankDays?.max ?? 365}
                          step="1"
                          className="bw-input w-24 text-sm h-[36px]"
                          value={form.rankDays[r - 1]}
                          disabled={loading}
                          onChange={(e) => setRankDays(r, e.target.value)}
                        />
                        <span className="text-sm text-bw-muted">days</span>
                        {saved && Number(form.rankDays[r - 1]) !== Number(saved.rankDays?.[r - 1]) && (
                          <span className="text-xs text-amber-300">was {fmt(saved.rankDays?.[r - 1])}</span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min={limits?.rankUserPercentage?.min ?? 0}
                          max={limits?.rankUserPercentage?.max ?? 100}
                          step="1"
                          className="bw-input w-28 text-sm h-[36px]"
                          value={value}
                          disabled={loading}
                          onChange={(e) => setRankPct(r, e.target.value)}
                        />
                        <span className="text-sm text-bw-muted">%</span>
                        {isChanged && (
                          <span className="text-xs text-amber-300">was {fmt(saved.rankUserPercentages?.[r - 1])}%</span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-3 text-right font-semibold text-emerald-400">
                      {Number.isFinite(pool) ? `${fmt(pool)}%` : '—'}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Change History" subtitle="Every change, newest first" />
        <CardBody className="p-0 overflow-x-auto">
          <table className="w-full text-sm min-w-[640px]">
            <thead>
              <tr className="text-left text-xs text-bw-muted border-b border-bw-border">
                <th className="px-5 py-3 font-medium">Date</th>
                <th className="px-5 py-3 font-medium">Setting</th>
                <th className="px-5 py-3 font-medium">Change</th>
                <th className="px-5 py-3 font-medium">Admin</th>
                <th className="px-5 py-3 font-medium">Reason</th>
              </tr>
            </thead>
            <tbody>
              {history.length === 0 && (
                <tr><td colSpan={5} className="px-5 py-6 text-center text-bw-muted">No changes yet</td></tr>
              )}
              {history.map((h) => (
                <tr key={h._id} className="border-b border-bw-border last:border-0">
                  <td className="px-5 py-3 text-bw-muted whitespace-nowrap">{new Date(h.at).toLocaleString()}</td>
                  <td className="px-5 py-3 text-bw-text">{h.label}</td>
                  <td className="px-5 py-3 text-bw-text">{fmtValue(h.from, h.field)} → {fmtValue(h.to, h.field)}</td>
                  <td className="px-5 py-3 text-bw-muted">{h.by}</td>
                  <td className="px-5 py-3 text-bw-muted">{h.reason || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardBody>
      </Card>

      <ConfirmModal
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={save}
        loading={saving}
        title="Save plan settings?"
        message={`${confirmMessage}. This applies to new joinings only.`}
        confirmLabel="Save"
        confirmVariant="primary"
      />
    </motion.div>
  )
}
