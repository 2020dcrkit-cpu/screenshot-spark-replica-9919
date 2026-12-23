import { createFileRoute } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { toast } from "sonner";

import { DataTable, InlineSelect, PageHeader, Person, Toolbar } from "@/components/crm-ui";
import { FormDialog, type Field } from "@/components/form-dialog";
import { Button } from "@/components/ui/button";
import { OFFER_STATUSES, formatDate, nextId, setOfferStatus } from "@/lib/crm-data";
import { updateDb, useDb } from "@/lib/crm-store";
import { listSearch, matches, mergeSearch, pageHead, type ListSearch } from "@/lib/list-search";

export const Route = createFileRoute("/offers")({
  validateSearch: listSearch,
  head: () => pageHead("Offer & Joining", "Offer letters released and student joining status."),
  component: OffersPage,
});

function OffersPage() {
  const db = useDb();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const setSearch = (patch: ListSearch) =>
    void navigate({ to: ".", search: (prev) => mergeSearch(prev, patch), replace: true });
  const studentName = (id: string) => db.students.find((x) => x.id === id)?.name ?? "—";
  const companyName = (id: string) => db.companies.find((x) => x.id === id)?.name ?? "—";
  const rows = db.offers.filter(
    (x) =>
      matches(search.q, studentName(x.studentId), companyName(x.companyId), x.role) &&
      (!search.f || x.status === search.f),
  );
  const fields: Field[] = [
    {
      name: "studentId",
      label: "Student",
      type: "select",
      required: true,
      options: db.students.map((x) => ({ value: x.id, label: x.name })),
    },
    {
      name: "companyId",
      label: "Company",
      type: "select",
      required: true,
      options: db.companies.map((x) => ({ value: x.id, label: x.name })),
    },
    { name: "role", label: "Job Role", required: true },
    { name: "ctc", label: "Salary Package (CTC)", placeholder: "e.g. ₹4.2 LPA" },
    { name: "offerDate", label: "Offer Date", type: "date", required: true },
    { name: "joiningDate", label: "Joining Date", type: "date" },
  ];

  return (
    <>
      <PageHeader
        title="Offer & Joining"
        description="Track offers and joining. When an offer is set to Joined, the student is marked as Placed."
        actions={
          <FormDialog
            title="Add offer"
            description="Record an offer released to a student."
            fields={fields}
            submitLabel="Add offer"
            trigger={
              <Button>
                <Plus /> Add Offer
              </Button>
            }
            onSubmit={(v) => {
              updateDb((d) => ({
                ...d,
                offers: [
                  ...d.offers,
                  {
                    id: nextId("OFF", d.offers.map((x) => x.id), 401),
                    studentId: v["studentId"] ?? "",
                    companyId: v["companyId"] ?? "",
                    role: v["role"] ?? "",
                    ctc: v["ctc"] || "—",
                    offerDate: v["offerDate"] ?? "",
                    joiningDate: v["joiningDate"] ?? "",
                    status: "Offer Released",
                  },
                ],
              }));
              toast.success("Offer added");
            }}
          />
        }
      />
      <Toolbar
        q={search.q ?? ""}
        onSearch={(q) => setSearch({ q })}
        placeholder="Search by student, company or job role"
        filters={[
          { label: "Status", value: search.f ?? "all", options: OFFER_STATUSES, onChange: (f) => setSearch({ f }) },
        ]}
      />
      <DataTable
        rows={rows}
        rowKey={(x) => x.id}
        columns={[
          { header: "Offer ID", cell: (x) => <span className="font-mono text-xs">{x.id}</span> },
          { header: "Student", cell: (x) => <Person name={studentName(x.studentId)} sub={x.studentId} /> },
          { header: "Company", cell: (x) => companyName(x.companyId) },
          { header: "Job Role", cell: (x) => x.role },
          { header: "Salary Package", cell: (x) => x.ctc },
          { header: "Offer Date", cell: (x) => formatDate(x.offerDate) },
          { header: "Joining Date", cell: (x) => formatDate(x.joiningDate) },
          {
            header: "Status",
            cell: (x) => (
              <InlineSelect
                label={`Offer status for ${studentName(x.studentId)}`}
                value={x.status}
                options={OFFER_STATUSES}
                onChange={(status) => {
                  updateDb((d) => setOfferStatus(d, x.id, status));
                  if (status === "Joined") toast.success(`${studentName(x.studentId)} marked as Placed`);
                }}
              />
            ),
          },
        ]}
      />
    </>
  );
}
