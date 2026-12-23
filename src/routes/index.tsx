import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Award,
  CalendarClock,
  GraduationCap,
  Send,
  ThumbsDown,
  ThumbsUp,
  UserCheck,
  UserX,
} from "lucide-react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";

import { DataTable, PageHeader, Panel, Person, StatCard, StatusBadge } from "@/components/crm-ui";
import { Button } from "@/components/ui/button";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { COURSES, dashboardStats, formatDate, interviewRows, referralRows } from "@/lib/crm-data";
import { useDb } from "@/lib/crm-store";
import { pageHead } from "@/lib/list-search";

export const Route = createFileRoute("/")({
  head: () =>
    pageHead(
      "Dashboard",
      "Placement overview for SV InfoTech: students, profiles shared, interviews, results and placements.",
    ),
  component: Dashboard,
});

const chartConfig = {
  students: { label: "Students", color: "var(--chart-1)" },
  placed: { label: "Placed", color: "var(--chart-2)" },
} satisfies ChartConfig;

function Dashboard() {
  const db = useDb();
  const stats = dashboardStats(db);
  const interviews = interviewRows(db);
  const upcoming = interviews
    .filter((x) => x.attendance === "Not Confirmed" || x.attendance === "Rescheduled")
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 5);
  const recent = interviews
    .filter((x) => x.attendance === "Attended" || x.attendance === "Absent")
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5);
  const pending = referralRows(db).filter(
    (x) => x.resumeSharedDate !== "" && x.hrResponse === "Pending",
  );
  const byCourse = COURSES.map((course) => {
    const list = db.students.filter((x) => x.course === course);
    return {
      course: course.replace(" Full Stack", "").replace("Software ", ""),
      students: list.length,
      placed: list.filter((x) => x.placementStatus === "Placed").length,
    };
  });
  const rate = stats.totalStudents ? Math.round((stats.placed / stats.totalStudents) * 100) : 0;

  return (
    <>
      <PageHeader
        title="Dashboard"
        description="A quick view of placement activity. All figures come from sample data."
        actions={
          <Button asChild>
            <Link to="/interviews">View interview schedule</Link>
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Total Students" value={stats.totalStudents} icon={GraduationCap} tone="primary" />
        <StatCard label="Profiles Shared" value={stats.profilesShared} icon={Send} tone="info" />
        <StatCard label="Interviews Scheduled" value={stats.interviewsScheduled} icon={CalendarClock} tone="neutral" />
        <StatCard label="Attended" value={stats.attended} icon={UserCheck} tone="success" />
        <StatCard label="Absent" value={stats.absent} icon={UserX} tone="danger" />
        <StatCard label="Selected" value={stats.selected} icon={ThumbsUp} tone="success" />
        <StatCard label="Rejected" value={stats.rejected} icon={ThumbsDown} tone="danger" />
        <StatCard label="Total Students Placed" value={stats.placed} icon={Award} tone="primary" />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Panel title="Upcoming interviews" description="Not yet attended, earliest first">
          <DataTable
            bare
            rows={upcoming}
            rowKey={(x) => x.id}
            empty="No upcoming interviews."
            columns={[
              { header: "Student", cell: (x) => <Person name={x.studentName} sub={x.role} /> },
              { header: "Company", cell: (x) => x.companyName },
              { header: "Date & time", cell: (x) => `${formatDate(x.date)}, ${x.time}` },
              { header: "Attendance", cell: (x) => <StatusBadge status={x.attendance} /> },
            ]}
          />
        </Panel>

        <Panel title="Recent interviews" description="Latest completed rounds">
          <DataTable
            bare
            rows={recent}
            rowKey={(x) => x.id}
            empty="No interviews recorded yet."
            columns={[
              { header: "Student", cell: (x) => <Person name={x.studentName} sub={`Round ${x.round}`} /> },
              { header: "Company", cell: (x) => x.companyName },
              { header: "Date", cell: (x) => formatDate(x.date) },
              { header: "Result", cell: (x) => <StatusBadge status={x.result} /> },
            ]}
          />
        </Panel>

        <Panel
          title="Pending HR responses"
          description="Resumes shared, waiting for the company's reply"
          action={
            <Button asChild variant="ghost" size="sm">
              <Link to="/resume-shared" search={{ f: "Pending" }}>
                View all
              </Link>
            </Button>
          }
        >
          <DataTable
            bare
            rows={pending}
            rowKey={(x) => x.id}
            empty="No pending HR responses."
            columns={[
              { header: "Student", cell: (x) => <Person name={x.studentName} sub={x.course} /> },
              { header: "Company", cell: (x) => x.companyName },
              { header: "Job role", cell: (x) => x.role },
              { header: "Shared on", cell: (x) => formatDate(x.resumeSharedDate) },
            ]}
          />
        </Panel>

        <Panel title="Placement statistics" description="Students and placements by course">
          <div className="p-4">
            <div className="mb-4 flex items-center gap-4">
              <div>
                <p className="text-3xl font-bold tabular-nums text-primary">{rate}%</p>
                <p className="text-xs text-muted-foreground">Overall placement rate</p>
              </div>
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                <div className="h-full rounded-full bg-primary" style={{ width: `${rate}%` }} />
              </div>
            </div>
            <ChartContainer config={chartConfig} className="h-56 w-full">
              <BarChart data={byCourse} margin={{ left: -20, right: 8 }}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="course" tickLine={false} axisLine={false} fontSize={11} interval={0} />
                <YAxis allowDecimals={false} tickLine={false} axisLine={false} fontSize={11} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <ChartLegend content={<ChartLegendContent />} />
                <Bar dataKey="students" fill="var(--color-students)" radius={4} />
                <Bar dataKey="placed" fill="var(--color-placed)" radius={4} />
              </BarChart>
            </ChartContainer>
          </div>
        </Panel>
      </div>
    </>
  );
}
