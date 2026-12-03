/** Currency display symbol */
export const CURRENCY_SYMBOL = '($)'

/** Decimal places for token amounts */
export const ROUND_OFF_TO = 4

/** 1 USDC reference value */
export const ONE_USDC = 1

/** 2X Fast-Track stake is a fixed 5 BW */
export const STAKE_AMOUNT = 5
export const STAKE_MIN = 5
export const STAKE_MAX = 5

/** Supported chain IDs */
export const CHAIN_IDS = {
  97: 'Binance Testnet',
  56: 'Binance Mainnet',
}

/** Date filter options */
export const DATE_FILTER_OPTIONS = ['all', 'daily', 'weekly', 'monthly', 'date range']

/** User status options */
export const USER_STATUS_OPTIONS = ['all', 'pending', 'active', 'banned']

/** Gift reward status options */
export const GIFT_STATUS_OPTIONS = ['all', 'pending', 'accepted', 'rejected']

/**
 * Gift filter values stay the stored rank titles ("1 star reward") so the
 * API lookup keeps working. Labels are the 2X Fast-Track rank names.
 */
export const STAR_REWARD_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: '1 star reward', label: 'Rank 1 – Bronze Leader' },
  { value: '2 star reward', label: 'Rank 2 – Silver Leader' },
  { value: '3 star reward', label: 'Rank 3 – Gold Leader' },
  { value: '4 star reward', label: 'Rank 4 – Platinum Leader' },
  { value: '5 star reward', label: 'Rank 5 – Diamond Leader' },
  { value: '6 star reward', label: 'Rank 6 – Crown Leader' },
  { value: '7 star reward', label: 'Rank 7 – BigWhale Legend' },
]

/** Navigation config — single source of truth */
export const NAV_ITEMS = [
  {
    id: 'dashboard',
    title: 'Dashboard',
    icon: 'Home',
    path: '/dashboard',
  },
  {
    id: 'users',
    title: 'Users',
    icon: 'Users',
    path: '/users/all-users',
  },
  {
    id: 'fast-track',
    title: '2X Fast-Track',
    icon: 'Zap',
    children: [
      { id: 'fast-track-overview', title: 'Overview', icon: 'Activity', path: '/fast-track' },
      { id: 'fast-track-withdrawals', title: 'Withdrawals', icon: 'DollarSign', path: '/fast-track/withdrawals' },
      { id: 'fast-track-settings', title: 'Rank Settings', icon: 'Sliders', path: '/fast-track/settings' },
    ],
  },
  {
    id: 'plan-v3',
    title: 'New Plan',
    icon: 'Settings',
    children: [
      { id: 'plan-settings', title: 'Plan Settings', icon: 'Sliders', path: '/plan-settings' },
      { id: 'plan-reports', title: 'Plan Reports', icon: 'BarChart2', path: '/plan-reports' },
    ],
  },
  {
    id: 'gift-rewards',
    title: 'Star Win Requests',
    icon: 'Gift',
    path: '/gift-rewards',
  },
  {
    id: 'reports',
    title: 'Reports',
    icon: 'BarChart2',
    children: [
      { id: 'banned-user', title: 'Banned Users', icon: 'UserX', path: '/banned-user' },
      { id: 'cash-inflow', title: 'Cash Inflow', icon: 'TrendingUp', path: '/cash-inflow' },
      { id: 'cash-outflow', title: 'Cash Outflow', icon: 'TrendingDown', path: '/cash-outflow' },
      { id: 'global-turnover', title: 'Global Turnover', icon: 'RefreshCcw', path: '/global-turnover' },
      { id: 'salary-rank-history', title: 'Salary Rank History', icon: 'Award', path: '/salary-rank-history' },
    ],
  },
  {
    id: 'set-rate',
    title: 'Set Rate',
    icon: 'Sliders',
    path: '/set-rate',
  },
  {
    id: 'stake-users',
    title: 'Stake Users',
    icon: 'TrendingUp',
    path: '/stake-users',
  },
  {
    id: 'token-approval',
    title: 'Token Approve',
    icon: 'CheckCircle',
    path: '/token-approval',
  },
  {
    id: 'contract-settings',
    title: 'Contract Settings',
    icon: 'Sliders',
    path: '/contract-settings',
  },
  {
    id: 'owner-wallet',
    title: 'Owner Wallet',
    icon: 'Key',
    path: '/owner-wallet',
  },
  {
    id: 'accounts-details',
    title: 'Accounts Details',
    icon: 'FileText',
    path: '/users-details',
  },
  {
    id: 'banner',
    title: 'Banner',
    icon: 'Bell',
    path: '/banner',
  },
  {
    id: 'support',
    title: 'Support',
    icon: 'MessageSquare',
    path: '/support-history',
  },
  {
    id: 'whatsapp-settings',
    title: 'WhatsApp Settings',
    icon: 'MessageCircle',
    path: '/whatsapp-settings',
  },
]
