import { useNavigate } from 'react-router-dom'
import { Segment } from '@/components/ui'

/** 体重ログ・食事記録で共通の切り替えタブ */
export function BodyTabs({ active }: { active: 'weight' | 'meal' }) {
  const navigate = useNavigate()
  return (
    <Segment
      items={[
        { value: 'weight', label: '体重' },
        { value: 'meal', label: '食事' },
      ]}
      value={active}
      onChange={(v) => navigate(`/${v}`)}
    />
  )
}
