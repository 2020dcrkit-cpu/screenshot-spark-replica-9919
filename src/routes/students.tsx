import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { FileText, Plus } from "lucide-react";
import { toast } from "sonner";

import { DataTable, InlineSelect, PageHeader, Person, StatusBadge, Toolbar } from "@/components/crm-ui";
import { FormDialog, type Field } from "@/components/form-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  CANDIDATE_TYPES,
  COURSES,
  PLACEMENT_STATUSES,
  formatDate,
  interviewRows,
  nextId,
  referralRows,
} from "@/lib/crm-data";
import { updateDb, useDb } from "@/lib/crm-store";
import { listSearch, matches, mergeSearch, pageHead, type ListSearch } from "@/lib/list-search";

export const Route = createFileRoute("/students")({
  validateSearch: listSearch,
  head: () =>
    pageHead("Students", "Register students and track their course, skills and placement status."),
  component: StudentsPage,
});

const fields: Field[] = [
  { name: "name", label: "Student Name", required: true, placeholder: "Full name" },
  { name: "mobile", label: "Mobile Number", type: "tel", required: true, placeholder: "10-digit mobile number" },
  { name: "email", label: "Email", type: "email", required: true, placeholder: "name@example.com" },
  { name: "course", label: "Course", type: "select", options: COURSES, required: true },
  { name: "skills", label: "Technical Skills", placeholder: "e.g. Java, Spring Boot, MySQL", full: true },
  { name: "type", label: "Fresher / Experienced", type: "select", options: CANDIDATE_TYPES, required: true },
  { name: "experience", label: "Experience", placeholder: "e.g. 2 years (leave empty for freshers)" },
  { name: "completionDate", label: "Training Completion Date", type: "date" },
  { name: "placementStatus", label: "Placement Status", type: "select", options: PLACEMENT_STATUSES, required: true },
  {
    name: "resume",
    label: "Resume",
    type: "file",
    full: true,
    hint: "Demo only: the file name is noted, the file itself is not stored yet.",
  },
];

function StudentsPage() {
  const db = useDb();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const setSearch = (patch: ListSearch) =>
    void navigate({ to: ".", search: (prev) => mergeSearch(prev, patch), replace: true });
  const [historyId, setHistoryId] = useState<string | null>(null);

  const rows = db.students.filter(
    (x) =>
      matches(search.q, x.id, x.name, x.mobile, x.email, x.skills) &&
      (!search.f || x.course === search.f) &&
      (!search.g || x.placementStatus === search.g),
  );
  const student = db.students.find((x) => x.id === historyId);
  const referrals = referralRows(db).filter((x) => x.studentId === historyId);
  const interviews = interviewRows(db).filter((x) => x.studentId === historyId);

  return (
    <>
      <PageHeader
        title="Students"
        description="Register students and keep their placement details up to date."
        actions={
          <FormDialog
            title="Register student"
            description="Use sample details only. Do not enter real student information yet."
            fields={fields}
            initial={{ type: "Fresher", placementStatus: "Not Started" }}
            submitLabel="Register student"
            trigger={
              <Button>
                <Plus /> Add Student
              </Button>
            }
            onSubmit={(v) => {
              const id = nextId("STU", db.students.map((x) => x.id), 1001);
              updateDb((d) => ({
                ...d,
                students: [
                  ...d.students,
                  {
                    id,
                    name: v["name"] ?? "",
                    mobile: v["mobile"] ?? "",
                    email: v["email"] ?? "",
                    course: v["course"] ?? "",
                    skills: v["skills"] ?? "",
                    type: v["type"] ?? "Fresher",
                    experience: v["experience"] || "—",
                    resume: v["resume"] ?? "",
                    completionDate: v["completionDate"] ?? "",
                    placementStatus: v["placementStatus"] ?? "Not Started",
                  },
                ],
              }));
              toast.success(`${v["name"] ?? "Student"} registered as ${id}`);
            }}
          />
        }
      />

      <Toolbar
        q={search.q ?? ""}
        onSearch={(q) => setSearch({ q })}
        placeholder="Search by name, ID, mobile, email or skill"
        filters={[
          { label: "Course", value: search.f ?? "all", options: COURSES, onChange: (f) => setSearch({ f }) },
          {
            label: "Placement Status",
            value: search.g ?? "all",
            options: PLACEMENT_STATUSES,
            onChange: (g) => setSearch({ g }),
          },
        ]}
      />

      <DataTable
        rows={rows}
        rowKey={(x) => x.id}
        columns={[
          { header: "Student ID", cell: (x) => <span className="font-mono text-xs">{x.id}</span> },
          { header: "Student Name", cell: (x) => <Person name={x.name} sub={x.email} /> },
          { header: "Mobile Number", cell: (x) => x.mobile },
          { header: "Course", cell: (x) => x.course },
          { header: "Technical Skills", cell: (x) => x.skills || "—" },
          { header: "Type", cell: (x) => x.type },
          { header: "Experience", cell: (x) => x.experience },
          {
            header: "Resume",
            cell: (x) =>
              x.resume ? (
                <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                  <FileText className="size-3.5" /> {x.resume}
                </span>
              ) : (
                "—"
              ),
          },
          { header: "Training Completion", cell: (x) => formatDate(x.completionDate) },
          {
            header: "Placement Status",
            cell: (x) => (
              <InlineSelect
                label={`Placement status for ${x.name}`}
                value={x.placementStatus}
                options={PLACEMENT_STATUSES}
                onChange={(placementStatus) =>
                  updateDb((d) => ({
                    ...d,
                    students: d.students.map((s) => (s.id === x.id ? { ...s, placementStatus } : s)),
                  }))
                }
              />
            ),
          },
          {
            header: "History",
            cell: (x) => (
              <Button variant="outline" size="sm" onClick={() => setHistoryId(x.id)}>
                View history
              </Button>
            ),
          },
        ]}
      />

      <Dialog open={historyId !== null} onOpenChange={(open) => !open && setHistoryId(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle>{student?.name ?? "Student"} — placement history</DialogTitle>
            <DialogDescription>
              Every company referral and interview round is kept as its own record.
            </DialogDescription>
          </DialogHeader>
          <h3 className="text-sm font-semibold">Company referrals ({referrals.length})</h3>
          <div className="rounded-lg border">
            <DataTable
              bare
              rows={referrals}
              rowKey={(x) => x.id}
              empty="Not referred to any company yet."
              columns={[
                { header: "Company", cell: (x) => x.companyName },
                { header: "Job role", cell: (x) => x.role },
                { header: "Resume shared", cell: (x) => formatDate(x.resumeSharedDate) },
                { header: "HR response", cell: (x) => <StatusBadge status={x.hrResponse} /> },
              ]}
            />
          </div>
          <h3 className="text-sm font-semibold">Interview rounds ({interviews.length})</h3>
          <div className="rounded-lg border">
            <DataTable
              bare
              rows={interviews}
              rowKey={(x) => x.id}
              empty="No interviews yet."
              columns={[
                { header: "Company", cell: (x) => x.companyName },
                { header: "Round", cell: (x) => `Round ${x.round}` },
                { header: "Date", cell: (x) => formatDate(x.date) },
                { header: "Attendance", cell: (x) => <StatusBadge status={x.attendance} /> },
                { header: "Result", cell: (x) => <StatusBadge status={x.result} /> },
              ]}
            />
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
