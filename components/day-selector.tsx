"use client"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const DAY_LABELS = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"]

interface DaySelectorProps {
  dates: string[]
  selectedDate: string
  today: string
  onSelect: (date: string) => void
}

export function DaySelector({
  dates,
  selectedDate,
  today,
  onSelect,
}: DaySelectorProps) {
  return (
    <div className="flex gap-1">
      {dates.map((date, index) => {
        const isSelected = date === selectedDate
        const isFuture = date > today
        const isToday = date === today

        return (
          <Button
            key={date}
            variant={isSelected ? "default" : "outline"}
            size="sm"
            disabled={isFuture}
            onClick={() => onSelect(date)}
            className={cn(
              "flex-1 flex-col gap-0.5 h-auto py-2",
              isToday && !isSelected && "border-primary"
            )}
          >
            <span className="text-xs">{DAY_LABELS[index]}</span>
            <span className="text-sm font-semibold">
              {new Date(date + "T00:00:00").getDate()}
            </span>
          </Button>
        )
      })}
    </div>
  )
}
