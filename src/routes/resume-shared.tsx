import { createFileRoute } from "@tanstack/react-router";

import { DataTable, InlineSelect, PageHeader, Person, Toolbar } from "@/components/crm-ui";
import { HR_RESPONSES, formatDate, referralRows } from "@/lib/crm-data";
import { updateDb, useDb } from "@/lib/crm-store";
import { listSearch, matches, mergeSearch, pageHead, type ListSearch } from "@/lib/list-search";

export const Route = createFileRoute("/resume-shared")({
  validateSearch: listSearch,
  head: () =>
    pageHead("Resume Shared", "Resumes shared with company HR and the response received for each."),
  component: ResumeSharedPage,
});

function ResumeSharedPage() {
  const db = useDb();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const setSearch = (patch: ListSearch) =>
    void navigate({ to: ".", search: (prev) => mergeSearch(prev, patch), replace: true });
  const rows = referralRows(db).filter(
    (x) =>
      x.resumeSharedDate !== "" &&
      matches(search.q, x.studentName, x.companyName, x.role, x.id) &&
      (!search.f || x.hrResponse === search.f),
  );
  const hr = (companyId: string) => db.companies.find((c) => c.id === companyId)?.hrName ?? "—";

  return (
    <>
      <PageHeader
        title="Resume Shared"
        description="Every resume sent to a company, with the HR response. To share a new one, use Candidate Shortlisting."
      />
      <Toolbar
        q={search.q ?? ""}
        onSearch={(q) => setSearch({ q })}
        placeholder="Search by student, company or job role"
        filters={[
          { label: "HR Response", value: search.f ?? "all", options: HR_RESPONSES, onChange: (f) => setSearch({ f }) },
        ]}
      />
      <DataTable
        rows={rows}
        rowKey={(x) => x.id}
        columns={[
          { header: "Referral ID", cell: (x) => <span className="font-mono text-xs">{x.id}</span> },
          { header: "Student", cell: (x) => <Person name={x.studentName} sub={x.course} /> },
          { header: "Company", cell: (x) => x.companyName },
          { header: "HR Contact", cell: (x) => hr(x.companyId) },
          { header: "Job Role", cell: (x) => x.role },
          { header: "Shared On", cell: (x) => formatDate(x.resumeSharedDate) },
          {
            header: "HR Response",
            cell: (x) => (
              <InlineSelect
                label={`HR response for ${x.studentName} at ${x.companyName}`}
                value={x.hrResponse}
                options={HR_RESPONSES}
                onChange={(hrResponse) =>
                  updateDb((d) => ({
                    ...d,
                    referrals: d.referrals.map((r) => (r.id === x.id ? { ...r, hrResponse } : r)),
                  }))
                }
              />
            ),
          },
        ]}
      />
    </>
  );
}
