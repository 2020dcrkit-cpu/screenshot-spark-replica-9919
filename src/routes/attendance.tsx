import { createFileRoute } from "@tanstack/react-router";
import { CalendarSync, CircleHelp, UserCheck, UserX } from "lucide-react";

import { DataTable, InlineSelect, PageHeader, Person, StatCard, Toolbar } from "@/components/crm-ui";
import { ATTENDANCE, formatDate, interviewRows, updateInterview } from "@/lib/crm-data";
import { updateDb, useDb } from "@/lib/crm-store";
import { listSearch, matches, mergeSearch, pageHead, type ListSearch } from "@/lib/list-search";

export const Route = createFileRoute("/attendance")({
  validateSearch: listSearch,
  head: () =>
    pageHead("Attendance Tracking", "Mark whether each student attended their interview."),
  component: AttendancePage,
});

function AttendancePage() {
  const db = useDb();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const setSearch = (patch: ListSearch) =>
    void navigate({ to: ".", search: (prev) => mergeSearch(prev, patch), replace: true });
  const all = interviewRows(db);
  const count = (status: string) => all.filter((x) => x.attendance === status).length;
  const rows = all
    .filter(
      (x) =>
        matches(search.q, x.studentName, x.companyName, x.role) &&
        (!search.f || x.attendance === search.f),
    )
    .sort((a, b) => b.date.localeCompare(a.date));

  return (
    <>
      <PageHeader
        title="Attendance Tracking"
        description="Mark attendance for each interview round using the drop-down in the last column."
      />
      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Attended" value={count("Attended")} icon={UserCheck} tone="success" />
        <StatCard label="Absent" value={count("Absent")} icon={UserX} tone="danger" />
        <StatCard label="Not Confirmed" value={count("Not Confirmed")} icon={CircleHelp} tone="warning" />
        <StatCard label="Rescheduled" value={count("Rescheduled")} icon={CalendarSync} tone="info" />
      </div>
      <Toolbar
        q={search.q ?? ""}
        onSearch={(q) => setSearch({ q })}
        placeholder="Search by student, company or job role"
        filters={[
          { label: "Attendance", value: search.f ?? "all", options: ATTENDANCE, onChange: (f) => setSearch({ f }) },
        ]}
      />
      <DataTable
        rows={rows}
        rowKey={(x) => x.id}
        columns={[
          { header: "Student", cell: (x) => <Person name={x.studentName} sub={`Round ${x.round}`} /> },
          { header: "Company", cell: (x) => x.companyName },
          { header: "Job Role", cell: (x) => x.role },
          { header: "Interview Date", cell: (x) => formatDate(x.date) },
          { header: "Time", cell: (x) => x.time },
          { header: "Mode", cell: (x) => x.mode },
          { header: "Remarks", cell: (x) => x.remarks || "—", className: "max-w-56 whitespace-normal" },
          {
            header: "Attendance Status",
            cell: (x) => (
              <InlineSelect
                label={`Attendance for ${x.studentName}, ${x.id}`}
                value={x.attendance}
                options={ATTENDANCE}
                onChange={(attendance) => updateDb((d) => updateInterview(d, x.id, { attendance }))}
              />
            ),
          },
        ]}
      />
    </>
  );
}
