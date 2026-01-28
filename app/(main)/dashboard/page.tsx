import { headers } from "next/headers"
import { auth } from "@/lib/auth"
import { getDashboardData } from "@/data/get-dashboard-data"
import { getWeekBoundaries } from "@/lib/date-utils"
import { DashboardChart } from "@/components/dashboard-chart"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

export default async function DashboardPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  })

  const { startDate, endDate } = getWeekBoundaries()
  const data = await getDashboardData(session!.user.id, startDate, endDate)

  return (
    <div className="mx-auto w-full max-w-2xl space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Dashboard</CardTitle>
        </CardHeader>
        <CardContent>
          <DashboardChart data={data} />
        </CardContent>
      </Card>
    </div>
  )
}
