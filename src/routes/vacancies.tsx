import { createFileRoute } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { toast } from "sonner";

import { DataTable, InlineSelect, PageHeader, Toolbar } from "@/components/crm-ui";
import { FormDialog, type Field } from "@/components/form-dialog";
import { Button } from "@/components/ui/button";
import { VACANCY_STATUSES, formatDate, nextId, todayIso } from "@/lib/crm-data";
import { updateDb, useDb } from "@/lib/crm-store";
import { listSearch, matches, mergeSearch, pageHead, type ListSearch } from "@/lib/list-search";

export const Route = createFileRoute("/vacancies")({
  validateSearch: listSearch,
  head: () => pageHead("Job Vacancies", "Open and closed job vacancies from hiring companies."),
  component: VacanciesPage,
});

function VacanciesPage() {
  const db = useDb();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const setSearch = (patch: ListSearch) =>
    void navigate({ to: ".", search: (prev) => mergeSearch(prev, patch), replace: true });
  const companyName = (id: string) => db.companies.find((x) => x.id === id)?.name ?? "—";
  const rows = db.vacancies.filter(
    (x) =>
      matches(search.q, x.role, x.skills, companyName(x.companyId)) &&
      (!search.f || x.status === search.f),
  );
  const fields: Field[] = [
    {
      name: "companyId",
      label: "Company",
      type: "select",
      required: true,
      options: db.companies.map((x) => ({ value: x.id, label: x.name })),
    },
    { name: "role", label: "Job Role", required: true, placeholder: "e.g. Junior Java Developer" },
    { name: "skills", label: "Skills Required", placeholder: "e.g. Java, Spring Boot", full: true },
    { name: "experience", label: "Experience", placeholder: "e.g. 0–1 year" },
    { name: "salary", label: "Salary Package", placeholder: "e.g. ₹3.5 – 4.5 LPA" },
    { name: "openings", label: "Number of Openings", type: "number" },
  ];

  return (
    <>
      <PageHeader
        title="Job Vacancies"
        description="Vacancies received from companies. Shortlist students against an open vacancy."
        actions={
          <FormDialog
            title="Add job vacancy"
            description="Record a new vacancy from a hiring company."
            fields={fields}
            submitLabel="Add vacancy"
            trigger={
              <Button>
                <Plus /> Add Vacancy
              </Button>
            }
            onSubmit={(v) => {
              updateDb((d) => ({
                ...d,
                vacancies: [
                  ...d.vacancies,
                  {
                    id: nextId("VAC", d.vacancies.map((x) => x.id), 101),
                    companyId: v["companyId"] ?? "",
                    role: v["role"] ?? "",
                    skills: v["skills"] ?? "",
                    experience: v["experience"] || "—",
                    salary: v["salary"] || "—",
                    openings: v["openings"] || "1",
                    postedDate: todayIso(),
                    status: "Open",
                  },
                ],
              }));
              toast.success(`Vacancy added: ${v["role"] ?? ""}`);
            }}
          />
        }
      />
      <Toolbar
        q={search.q ?? ""}
        onSearch={(q) => setSearch({ q })}
        placeholder="Search by job role, skill or company"
        filters={[
          { label: "Status", value: search.f ?? "all", options: VACANCY_STATUSES, onChange: (f) => setSearch({ f }) },
        ]}
      />
      <DataTable
        rows={rows}
        rowKey={(x) => x.id}
        columns={[
          { header: "Vacancy ID", cell: (x) => <span className="font-mono text-xs">{x.id}</span> },
          { header: "Job Role", cell: (x) => <span className="font-medium">{x.role}</span> },
          { header: "Company", cell: (x) => companyName(x.companyId) },
          { header: "Skills Required", cell: (x) => x.skills || "—" },
          { header: "Experience", cell: (x) => x.experience },
          { header: "Salary Package", cell: (x) => x.salary },
          { header: "Openings", cell: (x) => x.openings },
          { header: "Posted On", cell: (x) => formatDate(x.postedDate) },
          {
            header: "Students Referred",
            cell: (x) => db.referrals.filter((r) => r.vacancyId === x.id).length,
          },
          {
            header: "Status",
            cell: (x) => (
              <InlineSelect
                label={`Status for ${x.role}`}
                value={x.status}
                options={VACANCY_STATUSES}
                onChange={(status) =>
                  updateDb((d) => ({
                    ...d,
                    vacancies: d.vacancies.map((v) => (v.id === x.id ? { ...v, status } : v)),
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
