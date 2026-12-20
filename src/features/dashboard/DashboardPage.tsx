import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useBodyWeights } from '@/api/bodyWeights'
import { useExercises } from '@/api/exercises'
import { useSessions } from '@/api/sessions'
import { BodyTabIcon, MealIcon, RecordTabIcon } from '@/components/icons'
import {
  Button,
  Card,
  EmptyState,
  ListCard,
  ListRow,
  Page,
  SectionHead,
  SectionLabel,
  StatTile,
} from '@/components/ui'
import { fmtDate, ymd } from '@/lib/format'
import { isCardioMenu } from '@/lib/stats'

type RecentItem = {
  key: string
  date: string
  time: string
  name: string
  value: string
  to: string
  fromDashboard: boolean
}

/** ダッシュボード: 直近7日の集計・クイック記録・最近の記録（セッション+体重） */
export function DashboardPage() {
  const navigate = useNavigate()
  const exercises = useExercises()
  const sessions = useSessions()
  const weights = useBodyWeights()

  const summary = useMemo(() => {
    const menus = new Map((exercises.data ?? []).map((m) => [m.id, m]))
    const cutoffD = new Date()
    cutoffD.setDate(cutoffD.getDate() - 7)
    const cutoff = ymd(cutoffD.getFullYear(), cutoffD.getMonth(), cutoffD.getDate())

    let sessionCount = 0
    let totalVolume = 0
    const items: RecentItem[] = []
    for (const s of sessions.data ?? []) {
      const menu = menus.get(s.exerciseId)
      if (!menu) continue
      if (s.date >= cutoff) {
        sessionCount++
        if (!isCardioMenu(menu)) for (const set of s.sets) totalVolume += set.weight * set.reps
      }
      let value: string
      if (isCardioMenu(menu)) {
        const parts: string[] = []
        if (s.cardio?.dist != null) parts.push(`${s.cardio.dist} km`)
        if (s.cardio?.time != null) parts.push(`${s.cardio.time} 分`)
        value = parts.join(' / ') || '—'
      } else {
        value = `${s.sets.length}セット`
      }
      items.push({
        key: `s-${s.id}`,
        date: s.date,
        time: s.time,
        name: menu.name,
        value,
        to: `/menus/${menu.id}/sessions/${s.id}`,
        fromDashboard: true,
      })
    }

    // 体重変化: 最新と、直近7日より前で一番新しい記録を比較（無ければ最古の記録と比較）
    const sorted = [...(weights.data ?? [])].sort((a, b) =>
      a.log_date < b.log_date ? 1 : a.log_date > b.log_date ? -1 : 0,
    )
    let weightLabel = '—'
    let weightColor = 'var(--text)'
    let weightUnit = ''
    if (sorted.length) {
      weightUnit = 'kg'
      const latest = sorted[0]
      const baseline = sorted.find((w) => w.log_date < cutoff) ?? sorted[sorted.length - 1]
      if (baseline.id !== latest.id) {
        const delta = +(latest.weight_kg - baseline.weight_kg).toFixed(1)
        weightLabel = (delta > 0 ? '+' : '') + delta
        weightColor = delta < 0 ? 'var(--green)' : delta > 0 ? 'var(--red)' : 'var(--text)'
      } else {
        // 比較対象がまだ無い(記録が1件のみ)場合は現在値をそのまま出す
        weightLabel = String(latest.weight_kg)
        weightColor = 'var(--text)'
      }
    }
    for (const w of weights.data ?? []) {
      items.push({
        key: `w-${w.id}`,
        date: w.log_date,
        time: '12:00',
        name: '体重記録',
        value: `${w.weight_kg} kg`,
        to: '/weight',
        fromDashboard: false,
      })
    }
    items.sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time))

    return {
      sessionCount,
      totalVolume,
      weightLabel,
      weightColor,
      weightUnit,
      recent: items.slice(0, 5),
    }
  }, [exercises.data, sessions.data, weights.data])

  return (
    <Page id="dashboard">
      <SectionHead sub="直近7日の記録とクイックアクセス" />
      <SectionLabel>直近7日</SectionLabel>
      <div className="stats-grid" id="dash-stats">
        <StatTile label="セッション" value={summary.sessionCount} />
        <StatTile
          label="総ボリューム"
          value={summary.totalVolume > 0 ? summary.totalVolume.toFixed(0) : '—'}
          unit={summary.totalVolume > 0 ? 'kg' : ''}
        />
        <StatTile
          label="体重変化"
          value={summary.weightLabel}
          unit={summary.weightUnit}
          color={summary.weightColor}
        />
      </div>

      <SectionLabel>クイック記録</SectionLabel>
      <div className="qa-row">
        <Button className="qa-btn" onClick={() => navigate('/menus')}>
          <RecordTabIcon />
          セット記録
        </Button>
        <Button variant="secondary" className="qa-btn" onClick={() => navigate('/weight')}>
          <BodyTabIcon />
          体重記録
        </Button>
        <Button variant="secondary" className="qa-btn" onClick={() => navigate('/meal')}>
          <MealIcon />
          食事記録
        </Button>
      </div>

      <SectionLabel>最近の記録</SectionLabel>
      <div id="dash-recent">
        {summary.recent.length === 0 ? (
          <Card>
            <EmptyState
              icon="📋"
              title="まだ記録がありません"
              desc="クイック記録から始めましょう"
              compact
            />
          </Card>
        ) : (
          <ListCard>
            {summary.recent.map((it) => (
              <ListRow
                key={it.key}
                className="dash-recent-row"
                to={it.to}
                state={it.fromDashboard ? { from: '/' } : undefined}
                title={<span className="dash-recent-name">{it.name}</span>}
                sub={fmtDate(it.date)}
                value={<span className="dash-recent-val">{it.value}</span>}
              />
            ))}
          </ListCard>
        )}
      </div>
    </Page>
  )
}
