import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { CalendarPlus, Pencil } from "lucide-react";
import { toast } from "sonner";

import { DataTable, PageHeader, Person, StatusBadge, Toolbar } from "@/components/crm-ui";
import { FormDialog, type Field } from "@/components/form-dialog";
import { Button } from "@/components/ui/button";
import {
  ATTENDANCE,
  INTERVIEW_MODES,
  RESULTS,
  addInterview,
  formatDate,
  interviewRows,
  referralRows,
  updateInterview,
} from "@/lib/crm-data";
import { updateDb, useDb } from "@/lib/crm-store";
import { listSearch, matches, mergeSearch, pageHead, type ListSearch } from "@/lib/list-search";

export const Route = createFileRoute("/interviews")({
  validateSearch: listSearch,
  head: () =>
    pageHead(
      "Interview Schedule",
      "Track every interview round: date, mode, attendance, HR feedback, result and follow-up.",
    ),
  component: InterviewsPage,
});

const updateFields: Field[] = [
  { name: "attendance", label: "Attendance Status", type: "select", options: ATTENDANCE, required: true },
  { name: "result", label: "Interview Result", type: "select", options: RESULTS, required: true },
  { name: "feedback", label: "HR Feedback", type: "textarea" },
  { name: "nextFollowUp", label: "Next Follow-up Date", type: "date" },
  { name: "remarks", label: "Remarks", type: "textarea" },
];

function InterviewsPage() {
  const db = useDb();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const setSearch = (patch: ListSearch) =>
    void navigate({ to: ".", search: (prev) => mergeSearch(prev, patch), replace: true });
  const [editId, setEditId] = useState<string | null>(null);

  const all = interviewRows(db);
  const rows = all
    .filter(
      (x) =>
        matches(search.q, x.studentName, x.companyName, x.role, x.id) &&
        (!search.f || x.attendance === search.f) &&
        (!search.g || x.result === search.g),
    )
    .sort((a, b) => b.date.localeCompare(a.date));
  const editing = all.find((x) => x.id === editId);

  const scheduleFields: Field[] = [
    {
      name: "referralId",
      label: "Student and Company",
      type: "select",
      required: true,
      full: true,
      options: referralRows(db)
        .filter((x) => x.resumeSharedDate !== "")
        .map((x) => ({ value: x.id, label: `${x.studentName} — ${x.companyName} (${x.role})` })),
      hint: "Only students whose resume was shared are listed. A new round is added; earlier rounds stay as they are.",
    },
    { name: "date", label: "Interview Date", type: "date", required: true },
    { name: "time", label: "Interview Time", type: "time", required: true },
    { name: "mode", label: "Interview Mode", type: "select", options: INTERVIEW_MODES, required: true },
    { name: "remarks", label: "Remarks", type: "textarea" },
  ];

  return (
    <>
      <PageHeader
        title="Interview Schedule"
        description="One row per interview round. Earlier rounds are never replaced."
        actions={
          <FormDialog
            title="Schedule interview"
            description="Adds a new interview round for the chosen student and company."
            fields={scheduleFields}
            submitLabel="Schedule interview"
            trigger={
              <Button>
                <CalendarPlus /> Schedule Interview
              </Button>
            }
            onSubmit={(v) => {
              updateDb((d) =>
                addInterview(d, {
                  referralId: v["referralId"] ?? "",
                  date: v["date"] ?? "",
                  time: v["time"] ?? "",
                  mode: v["mode"] ?? "",
                  remarks: v["remarks"] ?? "",
                }),
              );
              toast.success("Interview scheduled as a new round");
            }}
          />
        }
      />
      <Toolbar
        q={search.q ?? ""}
        onSearch={(q) => setSearch({ q })}
        placeholder="Search by student, company or job role"
        filters={[
          { label: "Attendance", value: search.f ?? "all", options: ATTENDANCE, onChange: (f) => setSearch({ f }) },
          { label: "Result", value: search.g ?? "all", options: RESULTS, onChange: (g) => setSearch({ g }) },
        ]}
      />
      <DataTable
        rows={rows}
        rowKey={(x) => x.id}
        columns={[
          { header: "Student Name", cell: (x) => <Person name={x.studentName} sub={`${x.id} · Round ${x.round}`} /> },
          { header: "Company Name", cell: (x) => x.companyName },
          { header: "Job Role", cell: (x) => x.role },
          { header: "Interview Date", cell: (x) => formatDate(x.date) },
          { header: "Interview Time", cell: (x) => x.time },
          { header: "Interview Mode", cell: (x) => x.mode },
          { header: "Attendance Status", cell: (x) => <StatusBadge status={x.attendance} /> },
          { header: "HR Feedback", cell: (x) => x.feedback || "—", className: "max-w-56 whitespace-normal" },
          { header: "Interview Result", cell: (x) => <StatusBadge status={x.result} /> },
          { header: "Next Follow-up Date", cell: (x) => formatDate(x.nextFollowUp) },
          { header: "Remarks", cell: (x) => x.remarks || "—", className: "max-w-56 whitespace-normal" },
          {
            header: "Action",
            cell: (x) => (
              <Button variant="outline" size="sm" onClick={() => setEditId(x.id)}>
                <Pencil /> Update
              </Button>
            ),
          },
        ]}
      />
      {editing ? (
        <FormDialog
          open
          onOpenChange={(open) => !open && setEditId(null)}
          title={`Update interview ${editing.id}`}
          description={`${editing.studentName} — ${editing.companyName}, round ${editing.round}`}
          fields={updateFields}
          initial={{
            attendance: editing.attendance,
            result: editing.result,
            feedback: editing.feedback,
            nextFollowUp: editing.nextFollowUp,
            remarks: editing.remarks,
          }}
          submitLabel="Save changes"
          onSubmit={(v) => {
            updateDb((d) =>
              updateInterview(d, editing.id, {
                attendance: v["attendance"] ?? editing.attendance,
                result: v["result"] ?? editing.result,
                feedback: v["feedback"] ?? "",
                nextFollowUp: v["nextFollowUp"] ?? "",
                remarks: v["remarks"] ?? "",
              }),
            );
            toast.success("Interview updated");
          }}
        />
      ) : null}
    </>
  );
}
