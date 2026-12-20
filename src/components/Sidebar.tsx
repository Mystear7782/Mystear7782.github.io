import type { ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'

type Item = { path: string; icon: ReactNode; label: string; match: (pathname: string) => boolean }

const SECTIONS: { title: string; items: Item[] }[] = [
  {
    title: 'メニュー管理',
    items: [
      { path: '/menus/new', icon: '＋', label: 'メニューの追加', match: (p) => p === '/menus/new' },
    ],
  },
  {
    title: '分析・データ',
    items: [
      {
        path: '/analysis',
        icon: '📊',
        label: 'メニュー分析',
        match: (p) => p.startsWith('/analysis'),
      },
      { path: '/rm', icon: '🔢', label: 'RM換算表', match: (p) => p === '/rm' },
      { path: '/csv', icon: '📥', label: 'CSV出力 / 入力', match: (p) => p === '/csv' },
    ],
  },
  {
    title: '体重・食事記録',
    items: [{ path: '/meal', icon: '🍽️', label: '食事記録', match: (p) => p === '/meal' }],
  },
  {
    title: 'その他',
    items: [{ path: '/config', icon: '⚙️', label: '設定', match: (p) => p === '/config' }],
  },
]

/** 右上の設定アイコンから開くサイドバー（メニュー管理・分析・設定など） */
export function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { pathname } = useLocation()
  return (
    // 閉じている間は、画面外の項目にキーボードで移動できないようにする
    <div id="sidebar" className={open ? 'show' : ''} inert={!open}>
      <div className="sb-head">
        <div className="sb-logo">
          Workout<span>tracker</span>
        </div>
        <div className="sb-tagline">WORKOUT TRACKER</div>
      </div>
      <nav className="sb-nav">
        {SECTIONS.map((section) => (
          <div key={section.title}>
            <div className="sb-sec">{section.title}</div>
            {section.items.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`sb-item${item.match(pathname) ? ' active' : ''}`}
                aria-current={item.match(pathname) ? 'page' : undefined}
                onClick={onClose}
              >
                <span className="sb-icon" aria-hidden="true">
                  {item.icon}
                </span>
                {item.label}
              </Link>
            ))}
          </div>
        ))}
      </nav>
    </div>
  )
}
