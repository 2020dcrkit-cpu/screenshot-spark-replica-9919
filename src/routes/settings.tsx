import { useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { RotateCcw, Save } from "lucide-react";
import { toast } from "sonner";

import { PageHeader, Panel } from "@/components/crm-ui";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ATTENDANCE, COURSES, RESULTS, type Settings } from "@/lib/crm-data";
import { resetDb, updateDb, useDb } from "@/lib/crm-store";
import { pageHead } from "@/lib/list-search";

export const Route = createFileRoute("/settings")({
  head: () => pageHead("Settings", "Institute details and sample data controls."),
  component: SettingsPage,
});

const FIELDS: { key: keyof Settings; label: string }[] = [
  { key: "instituteName", label: "Institute Name" },
  { key: "address", label: "Address" },
  { key: "phone", label: "Phone" },
  { key: "email", label: "Email" },
  { key: "officer", label: "Placement Officer" },
];

function SettingsPage() {
  const db = useDb();
  return (
    <>
      <PageHeader title="Settings" description="Institute details and options used across the CRM." />
      <div className="grid gap-6 xl:grid-cols-2">
        {/* Remount when saved settings change, such as after a reset. */}
        <InstituteForm key={JSON.stringify(db.settings)} saved={db.settings} />

        <div className="grid content-start gap-6">
          <Panel title="Options used in the CRM" description="Shown here for reference">
            <div className="grid gap-4 p-4 text-sm">
              <Chips title="Courses" items={COURSES} />
              <Chips title="Attendance options" items={ATTENDANCE} />
              <Chips title="Result options" items={RESULTS} />
            </div>
          </Panel>

          <Panel
            title="Sample data"
            description="This stage has no database and no login. Everything you see is fictional sample data, and changes are saved only in this browser."
          >
            <div className="p-4">
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="outline">
                    <RotateCcw /> Reset sample data
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Reset sample data?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This removes every change you made in this browser and brings back the original
                      sample records.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={() => {
                        resetDb();
                        toast.success("Sample data restored");
                      }}
                    >
                      Reset
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </Panel>
        </div>
      </div>
    </>
  );
}

function InstituteForm({ saved }: { saved: Settings }) {
  const [form, setForm] = useState<Settings>(saved);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    updateDb((d) => ({ ...d, settings: form }));
    toast.success("Institute details saved in this browser");
  };
  return (
    <Panel title="Institute details" description="Shown in the top bar of every page">
      <form onSubmit={submit} className="grid gap-4 p-4">
        {FIELDS.map((field) => (
          <div key={field.key} className="grid gap-1.5">
            <Label htmlFor={`setting-${field.key}`}>{field.label}</Label>
            <Input
              id={`setting-${field.key}`}
              value={form[field.key]}
              onChange={(e) => setForm((prev) => ({ ...prev, [field.key]: e.target.value }))}
            />
          </div>
        ))}
        <div>
          <Button type="submit">
            <Save /> Save details
          </Button>
        </div>
      </form>
    </Panel>
  );
}

function Chips({ title, items }: { title: string; items: readonly string[] }) {
  return (
    <div>
      <p className="mb-2 font-medium">{title}</p>
      <div className="flex flex-wrap gap-2">
        {items.map((item) => (
          <span key={item} className="rounded-full bg-accent px-2.5 py-1 text-xs font-medium text-accent-foreground">
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}
