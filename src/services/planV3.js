import api from './api'

/** Plan V3 values: joining stake, daily income %, earning days per joining (+ limits). */
export const getPlanSettings = () => api.get('/admin/plan-v3/settings')

/** @param {{ joiningStake?:number, dailyRewardPercentage?:number, daysPerJoining?:number, reason?:string }} body */
export const updatePlanSettings = (body) => api.put('/admin/plan-v3/settings', body)

/** Latest changes to the plan values, newest first. */
export const getPlanSettingsHistory = () => api.get('/admin/plan-v3/settings/history')

/** One member's Plan V3 status: joining, earning days, cap, withdrawal, grants, payouts. */
export const getUserPlanV3 = (userId) => api.get(`/admin/plan-v3/user/${userId}`)

/** Retry a failed joining stake. */
export const retryJoiningStake = (userId) => api.post(`/admin/plan-v3/user/${userId}/retry-joining`)

/** @param {{ days:number, dailyAmount?:number, reason:string }} body */
export const addRewardDays = (userId, body) => api.post(`/admin/plan-v3/user/${userId}/reward-days`, body)

/** Stop a grant's remaining days. @param {{ reason:string }} body */
export const cancelGrant = (grantId, body) => api.post(`/admin/plan-v3/grants/${grantId}/cancel`, body)

/** Members whose joining stake is underpaid, failed or pending. */
export const getJoiningIssues = (status) => api.get('/admin/plan-v3/joining-issues', { params: { status } })

/** Daily payout totals. */
export const getPayoutReport = (days = 30) => api.get('/admin/plan-v3/payout-report', { params: { days } })
