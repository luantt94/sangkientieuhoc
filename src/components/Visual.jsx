// Hình minh hoạ đi kèm câu hỏi
import { FracBar, AngleFig } from './figures.jsx'

export default function Visual({ visual }) {
  if (!visual) return null
  if (visual.kind === 'fraction') return <div className="q-visual"><FracBar n={visual.n} d={visual.d} /></div>
  if (visual.kind === 'angle') return <div className="q-visual"><AngleFig deg={visual.deg} size={220} /></div>
  return null
}
