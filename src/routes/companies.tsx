import { createFileRoute } from "@tanstack/react-router";
import { Mail, Phone, Plus } from "lucide-react";
import { toast } from "sonner";

import { DataTable, PageHeader, Person, Toolbar } from "@/components/crm-ui";
import { FormDialog, type Field } from "@/components/form-dialog";
import { Button } from "@/components/ui/button";
import { nextId } from "@/lib/crm-data";
import { updateDb, useDb } from "@/lib/crm-store";
import { listSearch, matches, mergeSearch, pageHead, type ListSearch } from "@/lib/list-search";

export const Route = createFileRoute("/companies")({
  validateSearch: listSearch,
  head: () => pageHead("Companies & HR", "Hiring companies and their HR contacts."),
  component: CompaniesPage,
});

const fields: Field[] = [
  { name: "name", label: "Company Name", required: true },
  { name: "industry", label: "Industry", placeholder: "e.g. IT Services" },
  { name: "location", label: "Location", placeholder: "e.g. Madhapur, Hyderabad", full: true },
  { name: "hrName", label: "HR Contact Name", required: true },
  { name: "hrPhone", label: "HR Phone", type: "tel" },
  { name: "hrEmail", label: "HR Email", type: "email" },
];

function CompaniesPage() {
  const db = useDb();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const setSearch = (patch: ListSearch) =>
    void navigate({ to: ".", search: (prev) => mergeSearch(prev, patch), replace: true });
  const industries = [...new Set(db.companies.map((x) => x.industry).filter(Boolean))];
  const rows = db.companies.filter(
    (x) =>
      matches(search.q, x.name, x.hrName, x.location, x.hrEmail) &&
      (!search.f || x.industry === search.f),
  );

  return (
    <>
      <PageHeader
        title="Companies & HR"
        description="Hiring partners and the HR person to contact at each one."
        actions={
          <FormDialog
            title="Add company"
            description="Add a hiring company and its HR contact."
            fields={fields}
            submitLabel="Add company"
            trigger={
              <Button>
                <Plus /> Add Company
              </Button>
            }
            onSubmit={(v) => {
              updateDb((d) => {
                const n = Number(nextId("CMP", d.companies.map((x) => x.id), 1).split("-")[1]);
                return {
                  ...d,
                  companies: [
                    ...d.companies,
                    {
                      id: `CMP-${String(n).padStart(2, "0")}`,
                      name: v["name"] ?? "",
                      industry: v["industry"] ?? "",
                      location: v["location"] ?? "",
                      hrName: v["hrName"] ?? "",
                      hrPhone: v["hrPhone"] ?? "",
                      hrEmail: v["hrEmail"] ?? "",
                    },
                  ],
                };
              });
              toast.success(`${v["name"] ?? "Company"} added`);
            }}
          />
        }
      />
      <Toolbar
        q={search.q ?? ""}
        onSearch={(q) => setSearch({ q })}
        placeholder="Search by company, HR name or location"
        filters={[
          { label: "Industry", value: search.f ?? "all", options: industries, onChange: (f) => setSearch({ f }) },
        ]}
      />
      <DataTable
        rows={rows}
        rowKey={(x) => x.id}
        columns={[
          { header: "Company ID", cell: (x) => <span className="font-mono text-xs">{x.id}</span> },
          { header: "Company Name", cell: (x) => <Person name={x.name} sub={x.industry} /> },
          { header: "Location", cell: (x) => x.location || "—" },
          { header: "HR Contact", cell: (x) => x.hrName },
          {
            header: "HR Phone",
            cell: (x) => (
              <span className="inline-flex items-center gap-1.5">
                <Phone className="size-3.5 text-muted-foreground" /> {x.hrPhone || "—"}
              </span>
            ),
          },
          {
            header: "HR Email",
            cell: (x) => (
              <span className="inline-flex items-center gap-1.5">
                <Mail className="size-3.5 text-muted-foreground" /> {x.hrEmail || "—"}
              </span>
            ),
          },
          {
            header: "Open Vacancies",
            cell: (x) =>
              db.vacancies.filter((v) => v.companyId === x.id && v.status === "Open").length,
          },
          {
            header: "Students Referred",
            cell: (x) => {
              const vacancyIds = db.vacancies.filter((v) => v.companyId === x.id).map((v) => v.id);
              return db.referrals.filter((r) => vacancyIds.includes(r.vacancyId)).length;
            },
          },
        ]}
      />
    </>
  );
}
