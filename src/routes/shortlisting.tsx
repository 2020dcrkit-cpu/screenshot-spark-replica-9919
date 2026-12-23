import { createFileRoute } from "@tanstack/react-router";
import { Plus, Send } from "lucide-react";
import { toast } from "sonner";

import { DataTable, PageHeader, Person, StatusBadge, Toolbar } from "@/components/crm-ui";
import { FormDialog, type Field } from "@/components/form-dialog";
import { Button } from "@/components/ui/button";
import { formatDate, nextId, referralRows, todayIso } from "@/lib/crm-data";
import { updateDb, useDb } from "@/lib/crm-store";
import { listSearch, matches, mergeSearch, pageHead, type ListSearch } from "@/lib/list-search";

export const Route = createFileRoute("/shortlisting")({
  validateSearch: listSearch,
  head: () =>
    pageHead("Candidate Shortlisting", "Shortlist students for job vacancies before sharing resumes."),
  component: ShortlistingPage,
});

const RESUME_STATES = ["Shared", "Not Shared"] as const;

function ShortlistingPage() {
  const db = useDb();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const setSearch = (patch: ListSearch) =>
    void navigate({ to: ".", search: (prev) => mergeSearch(prev, patch), replace: true });
  const state = (shared: string) => (shared ? "Shared" : "Not Shared");
  const rows = referralRows(db).filter(
    (x) =>
      matches(search.q, x.studentName, x.companyName, x.role, x.id) &&
      (!search.f || state(x.resumeSharedDate) === search.f),
  );
  const fields: Field[] = [
    {
      name: "studentId",
      label: "Student",
      type: "select",
      required: true,
      full: true,
      options: db.students.map((x) => ({ value: x.id, label: `${x.name} (${x.course})` })),
    },
    {
      name: "vacancyId",
      label: "Job Vacancy",
      type: "select",
      required: true,
      full: true,
      options: db.vacancies
        .filter((x) => x.status === "Open")
        .map((x) => ({
          value: x.id,
          label: `${x.role} — ${db.companies.find((c) => c.id === x.companyId)?.name ?? ""}`,
        })),
      hint: "A student can be shortlisted for many companies. Each one is saved as a separate record.",
    },
  ];

  return (
    <>
      <PageHeader
        title="Candidate Shortlisting"
        description="Match students to open vacancies. Each shortlisting is a separate referral record."
        actions={
          <FormDialog
            title="Shortlist candidate"
            description="Choose a student and the vacancy to refer them to."
            fields={fields}
            submitLabel="Shortlist"
            trigger={
              <Button>
                <Plus /> Shortlist Candidate
              </Button>
            }
            onSubmit={(v) => {
              const studentId = v["studentId"] ?? "";
              const vacancyId = v["vacancyId"] ?? "";
              if (db.referrals.some((x) => x.studentId === studentId && x.vacancyId === vacancyId)) {
                toast.error("This student is already shortlisted for that vacancy.");
                return;
              }
              updateDb((d) => ({
                ...d,
                referrals: [
                  ...d.referrals,
                  {
                    id: nextId("REF", d.referrals.map((x) => x.id), 2001),
                    studentId,
                    vacancyId,
                    shortlistedDate: todayIso(),
                    resumeSharedDate: "",
                    hrResponse: "Pending",
                  },
                ],
              }));
              toast.success("Candidate shortlisted");
            }}
          />
        }
      />
      <Toolbar
        q={search.q ?? ""}
        onSearch={(q) => setSearch({ q })}
        placeholder="Search by student, company or job role"
        filters={[
          { label: "Resume", value: search.f ?? "all", options: RESUME_STATES, onChange: (f) => setSearch({ f }) },
        ]}
      />
      <DataTable
        rows={rows}
        rowKey={(x) => x.id}
        columns={[
          { header: "Referral ID", cell: (x) => <span className="font-mono text-xs">{x.id}</span> },
          { header: "Student", cell: (x) => <Person name={x.studentName} sub={x.course} /> },
          { header: "Company", cell: (x) => x.companyName },
          { header: "Job Role", cell: (x) => x.role },
          { header: "Shortlisted On", cell: (x) => formatDate(x.shortlistedDate) },
          { header: "Resume", cell: (x) => <StatusBadge status={state(x.resumeSharedDate)} /> },
          {
            header: "Action",
            cell: (x) =>
              x.resumeSharedDate ? (
                <span className="text-xs text-muted-foreground">
                  Shared on {formatDate(x.resumeSharedDate)}
                </span>
              ) : (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    updateDb((d) => ({
                      ...d,
                      referrals: d.referrals.map((r) =>
                        r.id === x.id ? { ...r, resumeSharedDate: todayIso() } : r,
                      ),
                    }));
                    toast.success(`Marked as shared with ${x.companyName}`);
                  }}
                >
                  <Send /> Mark resume shared
                </Button>
              ),
          },
        ]}
      />
    </>
  );
}
