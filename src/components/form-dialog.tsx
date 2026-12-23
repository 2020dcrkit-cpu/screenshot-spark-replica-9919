import { useState, type FormEvent, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

export type Option = string | { value: string; label: string };
export type Field = {
  name: string;
  label: string;
  type?: "text" | "email" | "tel" | "date" | "time" | "number" | "textarea" | "select" | "file";
  options?: readonly Option[];
  required?: boolean;
  placeholder?: string;
  hint?: string;
  full?: boolean;
};
export type FormValues = Record<string, string>;

type Props = {
  title: string;
  description: string;
  fields: Field[];
  onSubmit: (values: FormValues) => void;
  submitLabel?: string;
  initial?: FormValues;
  trigger?: ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
};

export function FormDialog(props: Props) {
  const [internalOpen, setInternalOpen] = useState(false);
  const open = props.open ?? internalOpen;
  const setOpen = (next: boolean) => {
    setInternalOpen(next);
    props.onOpenChange?.(next);
  };
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {props.trigger ? <DialogTrigger asChild>{props.trigger}</DialogTrigger> : null}
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{props.title}</DialogTitle>
          <DialogDescription>{props.description}</DialogDescription>
        </DialogHeader>
        <FormBody {...props} close={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}

function FormBody({
  fields,
  initial,
  onSubmit,
  submitLabel = "Save",
  close,
}: Props & { close: () => void }) {
  const [values, setValues] = useState<FormValues>(initial ?? {});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const set = (name: string, value: string) => setValues((prev) => ({ ...prev, [name]: value }));

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const found: Record<string, string> = {};
    for (const field of fields) {
      if (field.required && !(values[field.name] ?? "").trim()) {
        found[field.name] = `${field.label} is required`;
      }
    }
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    onSubmit(values);
    close();
  };

  return (
    <form onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
      {fields.map((field) => {
        const id = `field-${field.name}`;
        const value = values[field.name] ?? "";
        const error = errors[field.name];
        const type = field.type ?? "text";
        return (
          <div key={field.name} className={cn("grid gap-1.5", (field.full || type === "textarea") && "sm:col-span-2")}>
            <Label htmlFor={id}>
              {field.label}
              {field.required ? <span className="text-destructive"> *</span> : null}
            </Label>
            {type === "select" ? (
              <Select value={value} onValueChange={(next) => set(field.name, next)}>
                <SelectTrigger id={id} className="w-full" aria-invalid={Boolean(error)}>
                  <SelectValue placeholder={field.placeholder ?? "Select"} />
                </SelectTrigger>
                <SelectContent>
                  {(field.options ?? []).map((option) => {
                    const o = typeof option === "string" ? { value: option, label: option } : option;
                    return (
                      <SelectItem key={o.value} value={o.value}>
                        {o.label}
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            ) : type === "textarea" ? (
              <Textarea
                id={id}
                rows={3}
                value={value}
                placeholder={field.placeholder}
                onChange={(e) => set(field.name, e.target.value)}
              />
            ) : type === "file" ? (
              <Input
                id={id}
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={(e) => set(field.name, e.target.files?.[0]?.name ?? "")}
              />
            ) : (
              <Input
                id={id}
                type={type}
                value={value}
                placeholder={field.placeholder}
                aria-invalid={Boolean(error)}
                onChange={(e) => set(field.name, e.target.value)}
              />
            )}
            {field.hint ? <p className="text-xs text-muted-foreground">{field.hint}</p> : null}
            {error ? <p className="text-xs font-medium text-destructive">{error}</p> : null}
          </div>
        );
      })}
      <DialogFooter className="sm:col-span-2">
        <Button type="button" variant="outline" onClick={close}>
          Cancel
        </Button>
        <Button type="submit">{submitLabel}</Button>
      </DialogFooter>
    </form>
  );
}
