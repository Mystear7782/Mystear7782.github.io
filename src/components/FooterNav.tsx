import type { ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { BodyTabIcon, HomeTabIcon, RecordTabIcon, SetTabIcon } from './icons'

type Tab = {
  key: string
  path: string
  label: string
  icon: ReactNode
  match: (pathname: string) => boolean
}

const TABS: Tab[] = [
  { key: 'dashboard', path: '/', label: 'ホーム', icon: <HomeTabIcon />, match: (p) => p === '/' },
  {
    key: 'record',
    path: '/menus',
    label: '記録',
    icon: <RecordTabIcon />,
    match: (p) => p.startsWith('/menus'),
  },
  {
    key: 'menuset',
    path: '/menu-sets',
    label: 'セット',
    icon: <SetTabIcon />,
    match: (p) => p.startsWith('/menu-sets'),
  },
  {
    key: 'body',
    path: '/weight',
    label: 'ボディ',
    icon: <BodyTabIcon />,
    match: (p) => p === '/weight' || p === '/meal',
  },
]

/**
 * 下部のタブナビ。メニュー分析・RM換算表・CSV・設定は右上のボタンで開くサイドバー経由なので、
 * どのタブも点灯しない。
 */
export function FooterNav() {
  const { pathname } = useLocation()
  return (
    <nav id="footer-nav" className="glass" aria-label="メインメニュー">
      {TABS.map((t) => {
        const active = t.match(pathname)
        return (
          <Link
            key={t.key}
            to={t.path}
            data-tab={t.key}
            className={`fn-item${active ? ' active' : ''}`}
            aria-current={active ? 'page' : undefined}
          >
            {t.icon}
            <span className="fn-label">{t.label}</span>
          </Link>
        )
      })}
    </nav>
  )
}
