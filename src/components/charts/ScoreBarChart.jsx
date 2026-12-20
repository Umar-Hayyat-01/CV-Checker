import { Bar, BarChart, Cell, LabelList, ResponsiveContainer, XAxis, YAxis } from 'recharts'
import './ScoreBarChart.css'

const COLORS = ['var(--accent)', 'var(--muted)', 'var(--plum)']
const ROW_HEIGHT = 34
const TICK = { fill: 'var(--muted)', fontSize: 12 }

export default function ScoreBarChart({ data, horizontal = false, max = 100 }) {
  const height = horizontal ? data.length * ROW_HEIGHT + 16 : 240
  const cells = data.map((item, i) => <Cell key={item.name} fill={COLORS[i % COLORS.length]} />)
  return (
    <div className="chart">
      <ResponsiveContainer width="100%" height={height}>
        {horizontal ? (
          <BarChart data={data} layout="vertical" margin={{ left: 0, right: 28 }}>
            <XAxis type="number" hide domain={[0, max]} />
            <YAxis type="category" dataKey="name" width={110} tick={TICK} axisLine={false} tickLine={false} />
            <Bar dataKey="value" radius={[0, 6, 6, 0]} barSize={16}>
              {cells}
              <LabelList dataKey="value" position="right" fill="var(--text)" fontSize={12} />
            </Bar>
          </BarChart>
        ) : (
          <BarChart data={data} margin={{ top: 20, right: 8, left: 8 }}>
            <XAxis dataKey="name" tick={TICK} axisLine={false} tickLine={false} />
            <YAxis hide domain={[0, max]} />
            <Bar dataKey="value" radius={[6, 6, 0, 0]} maxBarSize={56}>
              {cells}
              <LabelList dataKey="value" position="top" fill="var(--text)" fontSize={12} />
            </Bar>
          </BarChart>
        )}
      </ResponsiveContainer>
    </div>
  )
}
