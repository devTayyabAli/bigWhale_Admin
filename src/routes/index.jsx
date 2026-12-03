import { Routes, Route, Navigate } from 'react-router-dom'
import { Suspense, lazy } from 'react'
import MainLayout from '@/layouts/MainLayout'
import AuthLayout from '@/layouts/AuthLayout'
import ProtectedRoute from './ProtectedRoute'
import PageLoader from '@/components/ui/PageLoader'

// ─── Lazy-loaded pages ────────────────────────────────────────────────────────
const Login          = lazy(() => import('@/pages/auth/Login'))
const ChangePassword = lazy(() => import('@/pages/auth/ChangePassword'))
const Dashboard      = lazy(() => import('@/pages/dashboard/Dashboard'))
const AllUsers       = lazy(() => import('@/pages/users/AllUsers'))
const UserDetails    = lazy(() => import('@/pages/users/UserDetails'))
const UserTeamDetails = lazy(() => import('@/pages/users/UserTeamDetails'))
const UserStakingHistory = lazy(() => import('@/pages/users/UserStakingHistory'))
const TeamsView      = lazy(() => import('@/pages/users/TeamsView'))
const GiftRewards    = lazy(() => import('@/pages/gift-rewards/GiftRewards'))
const AccountsDetails = lazy(() => import('@/pages/accounts/AccountsDetails'))
const BannedUsers    = lazy(() => import('@/pages/reports/BannedUsers'))
const CashInflow     = lazy(() => import('@/pages/reports/CashInflow'))
const CashOutflow    = lazy(() => import('@/pages/reports/CashOutflow'))
const GlobalTurnover = lazy(() => import('@/pages/reports/GlobalTurnover'))
const SalaryRankHistory = lazy(() => import('@/pages/reports/SalaryRankHistory'))
const SetRate        = lazy(() => import('@/pages/set-rate/SetRate'))
const StakeUsers     = lazy(() => import('@/pages/stake-users/StakeUsers'))
const TokenApproval  = lazy(() => import('@/pages/token-approval/TokenApproval'))
const ContractSettings = lazy(() => import('@/pages/contract-settings/ContractSettings'))
const OwnerWalletPage  = lazy(() => import('@/pages/owner-wallet/OwnerWalletPage'))
const Banner         = lazy(() => import('@/pages/banner/Banner'))
const SupportTickets   = lazy(() => import('@/pages/support/SupportTickets'))
const TicketView       = lazy(() => import('@/pages/support/TicketView'))
const WhatsAppSettings = lazy(() => import('@/pages/whatsapp-settings/WhatsAppSettings'))
const FastTrackOverview = lazy(() => import('@/pages/fast-track/FastTrackOverview'))
const FastTrackSettings = lazy(() => import('@/pages/fast-track/FastTrackSettings'))
const FastTrackWithdrawals = lazy(() => import('@/pages/fast-track/FastTrackWithdrawals'))
const PlanSettings = lazy(() => import('@/pages/plan-settings/PlanSettings'))
const PlanReports = lazy(() => import('@/pages/plan-settings/PlanReports'))
const NotFound         = lazy(() => import('@/pages/misc/NotFound'))

// ─── Route tree ───────────────────────────────────────────────────────────────
export default function AppRoutes() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* Auth routes */}
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<Navigate to="/login" replace />} />
        </Route>

        {/* Protected routes */}
        <Route
          element={
            <ProtectedRoute>
              <MainLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/change-password" element={<ChangePassword />} />

          {/* Users */}
          <Route path="/users/all-users" element={<AllUsers />} />
          <Route path="/users/user-details/:id" element={<UserDetails />} />
          <Route path="/users/user-team-details/:id" element={<UserTeamDetails />} />
          <Route path="/users/user-stakinghistory/:id" element={<UserStakingHistory />} />
          <Route path="/users/user-teams/:id" element={<TeamsView />} />

          {/* Features */}
          <Route path="/gift-rewards" element={<GiftRewards />} />
          <Route path="/users-details" element={<AccountsDetails />} />
          <Route path="/banner" element={<Banner />} />

          {/* Reports */}
          <Route path="/banned-user" element={<BannedUsers />} />
          <Route path="/cash-inflow" element={<CashInflow />} />
          <Route path="/cash-outflow" element={<CashOutflow />} />
          <Route path="/global-turnover" element={<GlobalTurnover />} />
          <Route path="/salary-rank-history" element={<SalaryRankHistory />} />

          {/* Web3 */}
          <Route path="/set-rate" element={<SetRate />} />
          <Route path="/stake-users" element={<StakeUsers />} />
          <Route path="/token-approval" element={<TokenApproval />} />
          <Route path="/contract-settings" element={<ContractSettings />} />
          <Route path="/owner-wallet" element={<OwnerWalletPage />} />

          {/* Support */}
          <Route path="/support-history" element={<SupportTickets />} />
          <Route path="/support/ticket-details/:id" element={<TicketView />} />

          {/* 2X Fast-Track */}
          <Route path="/fast-track" element={<FastTrackOverview />} />
          <Route path="/fast-track/withdrawals" element={<FastTrackWithdrawals />} />
          <Route path="/fast-track/settings" element={<FastTrackSettings />} />

          {/* Plan V3 */}
          <Route path="/plan-settings" element={<PlanSettings />} />
          <Route path="/plan-reports" element={<PlanReports />} />

          {/* Settings */}
          <Route path="/whatsapp-settings" element={<WhatsAppSettings />} />
        </Route>

        {/* 404 */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  )
}
