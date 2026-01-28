"use client"

import {
  Card,
  CardContent,
} from "@/components/ui/card"

const DAY_LABELS = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"]

interface DayMetric {
  date: string
  completedCount: number
  totalHabits: number
}

interface DashboardChartProps {
  data: DayMetric[]
}

export function DashboardChart({ data }: DashboardChartProps) {
  const hasData = data.some((d) => d.totalHabits > 0)

  if (!hasData) {
    return (
      <p className="text-sm text-muted-foreground">
        Nenhum hábito cadastrado. Crie hábitos para visualizar suas métricas.
      </p>
    )
  }

  const maxCount = Math.max(...data.map((d) => d.totalHabits), 1)

  return (
    <div className="flex gap-3">
      {data.map((day, index) => {
        const percentage =
          day.totalHabits > 0
            ? Math.round((day.completedCount / day.totalHabits) * 100)
            : 0
        const barHeight =
          day.totalHabits > 0
            ? (day.completedCount / maxCount) * 100
            : 0

        return (
          <div key={day.date} className="flex flex-1 flex-col items-center gap-2">
            <Card className="w-full">
              <CardContent className="flex flex-col items-center gap-1 p-3">
                <div className="relative flex h-24 w-full items-end justify-center">
                  <div
                    className="w-full rounded-t-sm bg-primary"
                    style={{ height: `${barHeight}%` }}
                  />
                </div>
                <span className="text-xs font-semibold">{percentage}%</span>
                <span className="text-xs text-muted-foreground">
                  {day.completedCount}/{day.totalHabits}
                </span>
              </CardContent>
            </Card>
            <span className="text-xs font-medium">{DAY_LABELS[index]}</span>
          </div>
        )
      })}
    </div>
  )
}
