// 共通のUI部品（docs/design-apple-plan.md §6）。クラス名とIDは旧アプリ・E2Eテストと互換。
import {
  useContext,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
} from 'react'
import { createPortal } from 'react-dom'
import { Link, useNavigate } from 'react-router-dom'
import { HeaderSlotContext } from './headerSlot'
import { BackIcon, ChevronRightIcon } from './icons'

/** ページ全体の枠。旧アプリの `page active` と `page-<名前>` のIDを引き継ぐ */
export function Page({ id, children }: { id: string; children: ReactNode }) {
  return (
    <div className="page active" id={`page-${id}`}>
      {children}
    </div>
  )
}

const cx = (...names: (string | false | undefined)[]) => names.filter(Boolean).join(' ')

/** 中身の上に浮かぶ、丸いガラスのアイコンボタン。アイコンだけなので label は必須 */
export function IconButton({
  label,
  className,
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button type="button" aria-label={label} {...rest} className={cx('icon-btn glass', className)}>
      {children}
    </button>
  )
}

export function Card({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div {...rest} className={cx('card', className)} />
}

/** カードの上に置くセクション名 */
export function SectionLabel({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div {...rest} className={cx('section-label', className)} />
}

/** ListRow を並べるカード */
export function ListCard({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div {...rest} className={cx('list-card', className)} />
}

/** リストの1行。to があればリンク、onClick があればボタンになり、右に「›」が付く */
export function ListRow({
  icon,
  title,
  sub,
  value,
  to,
  state,
  onClick,
  className,
}: {
  icon?: ReactNode
  title: ReactNode
  sub?: ReactNode
  value?: ReactNode
  to?: string
  /** リンク先の location.state */
  state?: unknown
  onClick?: () => void
  className?: string
}) {
  const content = (
    <>
      {icon && <span className="list-row-icon">{icon}</span>}
      <span className="list-row-body">
        <span className="list-row-title">{title}</span>
        {sub && <span className="list-row-sub">{sub}</span>}
      </span>
      {value && <span className="list-row-value">{value}</span>}
      {(to || onClick) && (
        <span className="list-row-chevron" aria-hidden="true">
          <ChevronRightIcon />
        </span>
      )}
    </>
  )
  if (to)
    return (
      <Link className={cx('list-row', className)} to={to} state={state} onClick={onClick}>
        {content}
      </Link>
    )
  if (onClick)
    return (
      <button type="button" className={cx('list-row', className)} onClick={onClick}>
        {content}
      </button>
    )
  return <div className={cx('list-row', className)}>{content}</div>
}

/** 数値タイル（ラベルの下に値と単位） */
export function StatTile({
  label,
  value,
  unit,
  color,
}: {
  label: string
  value: ReactNode
  unit?: string
  /** 値の文字色（CSSの値） */
  color?: string
}) {
  return (
    <div className="stat-box tile">
      <div className="stat-label">{label}</div>
      <div className="stat-figure">
        <span className="stat-val" style={color ? { color } : undefined}>
          {value}
        </span>
        {unit && <span className="stat-unit"> {unit}</span>}
      </div>
    </div>
  )
}

/** 切り替え（セグメント） */
export function Segment<T extends string>({
  items,
  value,
  onChange,
}: {
  items: { value: T; label: string; id?: string }[]
  value: T
  onChange: (value: T) => void
}) {
  return (
    <div className="ana-tabs">
      {items.map((item) => (
        <button
          key={item.value}
          type="button"
          id={item.id}
          className={cx('ana-tab', item.value === value && 'active')}
          aria-pressed={item.value === value}
          onClick={() => onChange(item.value)}
        >
          {item.label}
        </button>
      ))}
    </div>
  )
}

/** 主ボタン / 補助ボタン。通信を伴うものは LoadingButton を使う */
export function Button({
  variant = 'primary',
  className,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' }) {
  return <button type="button" {...rest} className={cx(`btn-${variant}`, className)} />
}

/** 大きく表示する数値入力（右端に単位） */
export function NumberInput({
  unit,
  className,
  ...rest
}: InputHTMLAttributes<HTMLInputElement> & { unit: string }) {
  return (
    <div className="big-wrap">
      <input type="number" {...rest} className={cx('big-input', className)} />
      <span className="big-unit">{unit}</span>
    </div>
  )
}

/** 小さな札（チップ） */
export function Chip({ className, ...rest }: HTMLAttributes<HTMLSpanElement>) {
  return <span {...rest} className={cx('tag', className)} />
}

/** 画面の説明文。画面名は AppLayout の大見出しが出す */
export function SectionHead({ sub }: { sub: string }) {
  return (
    <div className="sec-head">
      <div className="sec-sub">{sub}</div>
    </div>
  )
}

export function BackButton({
  to,
  label,
  id,
  labelId,
}: {
  /** 戻り先のパス */
  to: string
  label: string
  id?: string
  /** ラベル(span)のid（旧アプリ・E2Eテストとの互換） */
  labelId?: string
}) {
  const navigate = useNavigate()
  const slot = useContext(HeaderSlotContext)
  const button = (
    <IconButton label={label} className="back-btn" id={id} onClick={() => navigate(to)}>
      <BackIcon />
      <span id={labelId} className="sr-only">
        {label}
      </span>
    </IconButton>
  )
  if (slot === undefined) return button
  return slot && createPortal(button, slot)
}

export function EmptyState({
  icon,
  title,
  desc,
  compact,
}: {
  icon?: string
  title: string
  desc?: ReactNode
  compact?: boolean
}) {
  return (
    <div className="empty-state" style={compact ? { padding: '32px 16px' } : undefined}>
      {icon && <div className="empty-icon">{icon}</div>}
      <div className="empty-title">{title}</div>
      {desc && <div className="empty-desc">{desc}</div>}
    </div>
  )
}

type LoadingButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  loading?: boolean
  /** ローディング中に表示する文言（省略時は元の文言のまま） */
  loadingLabel?: string
}

/** 通信中にスピナーを出して押せなくするボタン */
export function LoadingButton({
  loading,
  loadingLabel,
  children,
  className = 'btn-primary',
  disabled,
  ...rest
}: LoadingButtonProps) {
  return (
    <button
      type="button"
      {...rest}
      className={`${className}${loading ? ' is-loading' : ''}`}
      disabled={disabled || loading}
    >
      {loading && <div className="spinner" />}
      {loading && loadingLabel ? loadingLabel : children}
    </button>
  )
}

/** モーダル。背景クリックで閉じる。旧アプリのID付きスタイル(#edit-menu-modal等)を使う */
export function Modal({
  id,
  title,
  onClose,
  children,
}: {
  id: string
  title: string
  onClose: () => void
  children: ReactNode
}) {
  return (
    <div
      id={id}
      className="show"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="modal-box" role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-title">{title}</div>
        {children}
      </div>
    </div>
  )
}

/** 初回取得中・取得失敗のときの表示。取得済み(キャッシュ含む)ならそのまま子を描画する */
export function QueryBoundary({
  isPending,
  isError,
  onRetry,
  children,
}: {
  isPending: boolean
  isError: boolean
  onRetry?: () => void
  children: ReactNode
}) {
  if (isPending) return <EmptyState title="読み込み中..." />
  if (isError)
    return (
      <EmptyState
        icon="⚠️"
        title="データを取得できませんでした"
        desc={
          onRetry ? (
            <button type="button" className="btn-mini" onClick={onRetry}>
              再読み込み
            </button>
          ) : (
            '通信を確認してください'
          )
        }
      />
    )
  return <>{children}</>
}
