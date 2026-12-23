import { createFileRoute } from "@tanstack/react-router";
import { Award, CalendarClock, GraduationCap, Send } from "lucide-react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";

import { DataTable, PageHeader, Panel, StatCard, Toolbar } from "@/components/crm-ui";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { COURSES, RESULTS, interviewRows, referralRows } from "@/lib/crm-data";
import { useDb } from "@/lib/crm-store";
import { listSearch, matches, mergeSearch, pageHead, type ListSearch } from "@/lib/list-search";

export const Route = createFileRoute("/reports")({
  validateSearch: listSearch,
  head: () =>
    pageHead("Reports", "Placement reports by course and by company for SV InfoTech."),
  component: ReportsPage,
});

const chartConfig = {
  interviews: { label: "Interviews", color: "var(--chart-1)" },
  selected: { label: "Selected", color: "var(--chart-2)" },
} satisfies ChartConfig;

function ReportsPage() {
  const db = useDb();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const setSearch = (patch: ListSearch) =>
    void navigate({ to: ".", search: (prev) => mergeSearch(prev, patch), replace: true });

  const students = db.students.filter((x) => !search.f || x.course === search.f);
  const ids = new Set(students.map((x) => x.id));
  const referrals = referralRows(db).filter((x) => ids.has(x.studentId));
  const interviews = interviewRows(db).filter((x) => ids.has(x.studentId));
  const placed = students.filter((x) => x.placementStatus === "Placed").length;

  const courseRows = COURSES.filter((c) => !search.f || c === search.f).map((course) => {
    const list = students.filter((x) => x.course === course);
    const set = new Set(list.map((x) => x.id));
    const done = list.filter((x) => x.placementStatus === "Placed").length;
    return {
      course,
      students: list.length,
      shared: referrals.filter((x) => set.has(x.studentId) && x.resumeSharedDate !== "").length,
      interviews: interviews.filter((x) => set.has(x.studentId)).length,
      placed: done,
      rate: list.length ? `${Math.round((done / list.length) * 100)}%` : "—",
    };
  });
  const companyRows = db.companies
    .map((company) => {
      const list = interviews.filter((x) => x.companyName === company.name);
      return {
        name: company.name,
        short: company.name.split(" ")[0] ?? company.name,
        referred: referrals.filter((x) => x.companyId === company.id).length,
        interviews: list.length,
        selected: list.filter((x) => x.result === "Selected").length,
        rejected: list.filter((x) => x.result === "Rejected").length,
        offers: db.offers.filter((x) => x.companyId === company.id && ids.has(x.studentId)).length,
      };
    })
    .filter((x) => matches(search.q, x.name));

  return (
    <>
      <PageHeader
        title="Reports"
        description="Summary of placement activity. Choose a course to narrow every figure on this page."
      />
      <Toolbar
        q={search.q ?? ""}
        onSearch={(q) => setSearch({ q })}
        placeholder="Search company in the company report"
        filters={[
          { label: "Course", value: search.f ?? "all", options: COURSES, onChange: (f) => setSearch({ f }) },
        ]}
      />
      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Students" value={students.length} icon={GraduationCap} />
        <StatCard
          label="Profiles Shared"
          value={referrals.filter((x) => x.resumeSharedDate !== "").length}
          icon={Send}
          tone="info"
        />
        <StatCard label="Interview Rounds" value={interviews.length} icon={CalendarClock} tone="neutral" />
        <StatCard
          label="Students Placed"
          value={placed}
          icon={Award}
          tone="success"
          hint={students.length ? `${Math.round((placed / students.length) * 100)}% placement rate` : "No students"}
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title="Interviews and selections by company">
          <div className="p-4">
            <ChartContainer config={chartConfig} className="h-64 w-full">
              <BarChart data={companyRows} margin={{ left: -20, right: 8 }}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="short" tickLine={false} axisLine={false} fontSize={11} interval={0} />
                <YAxis allowDecimals={false} tickLine={false} axisLine={false} fontSize={11} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <ChartLegend content={<ChartLegendContent />} />
                <Bar dataKey="interviews" fill="var(--color-interviews)" radius={4} />
                <Bar dataKey="selected" fill="var(--color-selected)" radius={4} />
              </BarChart>
            </ChartContainer>
          </div>
        </Panel>

        <Panel title="Interview results" description="Share of all interview rounds">
          <div className="grid gap-4 p-4">
            {RESULTS.map((result) => {
              const n = interviews.filter((x) => x.result === result).length;
              const pct = interviews.length ? Math.round((n / interviews.length) * 100) : 0;
              return (
                <div key={result}>
                  <div className="mb-1.5 flex justify-between text-sm">
                    <span className="font-medium">{result}</span>
                    <span className="tabular-nums text-muted-foreground">
                      {n} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-muted">
                    <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </Panel>

        <Panel title="Course-wise report" className="xl:col-span-2">
          <DataTable
            bare
            rows={courseRows}
            rowKey={(x) => x.course}
            columns={[
              { header: "Course", cell: (x) => <span className="font-medium">{x.course}</span> },
              { header: "Students", cell: (x) => x.students },
              { header: "Profiles Shared", cell: (x) => x.shared },
              { header: "Interview Rounds", cell: (x) => x.interviews },
              { header: "Placed", cell: (x) => x.placed },
              { header: "Placement Rate", cell: (x) => x.rate },
            ]}
          />
        </Panel>

        <Panel title="Company-wise report" className="xl:col-span-2">
          <DataTable
            bare
            rows={companyRows}
            rowKey={(x) => x.name}
            columns={[
              { header: "Company", cell: (x) => <span className="font-medium">{x.name}</span> },
              { header: "Students Referred", cell: (x) => x.referred },
              { header: "Interview Rounds", cell: (x) => x.interviews },
              { header: "Selected", cell: (x) => x.selected },
              { header: "Rejected", cell: (x) => x.rejected },
              { header: "Offers", cell: (x) => x.offers },
            ]}
          />
        </Panel>
      </div>
    </>
  );
}
