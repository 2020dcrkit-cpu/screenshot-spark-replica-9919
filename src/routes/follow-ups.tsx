import { createFileRoute } from "@tanstack/react-router";
import { Check, Plus, RotateCcw } from "lucide-react";
import { toast } from "sonner";

import { DataTable, PageHeader, StatusBadge, Toolbar } from "@/components/crm-ui";
import { FormDialog, type Field } from "@/components/form-dialog";
import { Button } from "@/components/ui/button";
import { FOLLOWUP_STATUSES, formatDate, nextId } from "@/lib/crm-data";
import { updateDb, useDb } from "@/lib/crm-store";
import { listSearch, matches, mergeSearch, pageHead, type ListSearch } from "@/lib/list-search";

export const Route = createFileRoute("/follow-ups")({
  validateSearch: listSearch,
  head: () => pageHead("Follow-ups", "Reminders to follow up with HR contacts and students."),
  component: FollowUpsPage,
});

const fields: Field[] = [
  { name: "contact", label: "Follow up with", required: true, placeholder: "HR or student name", full: true },
  { name: "subject", label: "What to follow up", required: true, full: true },
  { name: "dueDate", label: "Follow-up Date", type: "date", required: true },
  { name: "owner", label: "Assigned To", placeholder: "e.g. Placement Officer" },
];

function FollowUpsPage() {
  const db = useDb();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const setSearch = (patch: ListSearch) =>
    void navigate({ to: ".", search: (prev) => mergeSearch(prev, patch), replace: true });
  const rows = db.followUps
    .filter(
      (x) => matches(search.q, x.contact, x.subject, x.owner) && (!search.f || x.status === search.f),
    )
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const setStatus = (id: string, status: string) =>
    updateDb((d) => ({
      ...d,
      followUps: d.followUps.map((x) => (x.id === id ? { ...x, status } : x)),
    }));

  return (
    <>
      <PageHeader
        title="Follow-ups"
        description="Things to chase with HR contacts and students, earliest date first."
        actions={
          <FormDialog
            title="Add follow-up"
            description="Create a reminder to follow up with an HR contact or a student."
            fields={fields}
            submitLabel="Add follow-up"
            trigger={
              <Button>
                <Plus /> Add Follow-up
              </Button>
            }
            onSubmit={(v) => {
              updateDb((d) => ({
                ...d,
                followUps: [
                  ...d.followUps,
                  {
                    id: nextId("FUP", d.followUps.map((x) => x.id), 501),
                    contact: v["contact"] ?? "",
                    subject: v["subject"] ?? "",
                    dueDate: v["dueDate"] ?? "",
                    owner: v["owner"] || d.settings.officer,
                    status: "Pending",
                  },
                ],
              }));
              toast.success("Follow-up added");
            }}
          />
        }
      />
      <Toolbar
        q={search.q ?? ""}
        onSearch={(q) => setSearch({ q })}
        placeholder="Search follow-ups"
        filters={[
          { label: "Status", value: search.f ?? "all", options: FOLLOWUP_STATUSES, onChange: (f) => setSearch({ f }) },
        ]}
      />
      <DataTable
        rows={rows}
        rowKey={(x) => x.id}
        columns={[
          { header: "Follow-up ID", cell: (x) => <span className="font-mono text-xs">{x.id}</span> },
          { header: "Follow up with", cell: (x) => <span className="font-medium">{x.contact}</span> },
          { header: "Subject", cell: (x) => x.subject, className: "max-w-72 whitespace-normal" },
          { header: "Follow-up Date", cell: (x) => formatDate(x.dueDate) },
          { header: "Assigned To", cell: (x) => x.owner },
          { header: "Status", cell: (x) => <StatusBadge status={x.status} /> },
          {
            header: "Action",
            cell: (x) =>
              x.status === "Pending" ? (
                <Button size="sm" variant="outline" onClick={() => setStatus(x.id, "Done")}>
                  <Check /> Mark done
                </Button>
              ) : (
                <Button size="sm" variant="ghost" onClick={() => setStatus(x.id, "Pending")}>
                  <RotateCcw /> Reopen
                </Button>
              ),
          },
        ]}
      />
    </>
  );
}
