import { createFileRoute } from "@tanstack/react-router";
import { Hourglass, PauseCircle, ThumbsDown, ThumbsUp } from "lucide-react";

import { DataTable, InlineSelect, PageHeader, Person, StatCard, StatusBadge, Toolbar } from "@/components/crm-ui";
import { RESULTS, formatDate, interviewRows, updateInterview } from "@/lib/crm-data";
import { updateDb, useDb } from "@/lib/crm-store";
import { listSearch, matches, mergeSearch, pageHead, type ListSearch } from "@/lib/list-search";

export const Route = createFileRoute("/results")({
  validateSearch: listSearch,
  head: () => pageHead("Interview Results", "Record the result and HR feedback for each interview."),
  component: ResultsPage,
});

function ResultsPage() {
  const db = useDb();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const setSearch = (patch: ListSearch) =>
    void navigate({ to: ".", search: (prev) => mergeSearch(prev, patch), replace: true });
  const all = interviewRows(db);
  const count = (result: string) => all.filter((x) => x.result === result).length;
  const rows = all
    .filter(
      (x) =>
        matches(search.q, x.studentName, x.companyName, x.role) &&
        (!search.f || x.result === search.f),
    )
    .sort((a, b) => b.date.localeCompare(a.date));

  return (
    <>
      <PageHeader
        title="Interview Results"
        description="Set the result of each interview round. Each round keeps its own result."
      />
      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Selected" value={count("Selected")} icon={ThumbsUp} tone="success" />
        <StatCard label="Rejected" value={count("Rejected")} icon={ThumbsDown} tone="danger" />
        <StatCard label="On Hold" value={count("On Hold")} icon={PauseCircle} tone="warning" />
        <StatCard label="Pending" value={count("Pending")} icon={Hourglass} tone="neutral" />
      </div>
      <Toolbar
        q={search.q ?? ""}
        onSearch={(q) => setSearch({ q })}
        placeholder="Search by student, company or job role"
        filters={[
          { label: "Result", value: search.f ?? "all", options: RESULTS, onChange: (f) => setSearch({ f }) },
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
          { header: "Attendance", cell: (x) => <StatusBadge status={x.attendance} /> },
          { header: "HR Feedback", cell: (x) => x.feedback || "—", className: "max-w-64 whitespace-normal" },
          {
            header: "Interview Result",
            cell: (x) => (
              <InlineSelect
                label={`Result for ${x.studentName}, ${x.id}`}
                value={x.result}
                options={RESULTS}
                onChange={(result) => updateDb((d) => updateInterview(d, x.id, { result }))}
              />
            ),
          },
        ]}
      />
    </>
  );
}
