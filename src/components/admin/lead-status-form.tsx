import type { LeadStatus } from "@prisma/client";
import { updateLeadStatusAction } from "@/app/admin/leads/actions";

const statuses: { value: LeadStatus; label: string }[] = [
  { value: "NEW", label: "Новая" },
  { value: "IN_PROGRESS", label: "В работе" },
  { value: "WAITING_REPLY", label: "Ожидает ответа" },
  { value: "DONE", label: "Завершена" },
  { value: "ARCHIVED", label: "Архив" },
];

type LeadStatusFormProps = {
  leadId: string;
  status: LeadStatus;
  managerComment: string | null;
};

export function LeadStatusForm({
  leadId,
  status,
  managerComment,
}: LeadStatusFormProps) {
  const action = updateLeadStatusAction.bind(null, leadId);

  return (
    <form action={action} className="flex flex-col gap-2 md:min-w-64">
      <select
        name="status"
        defaultValue={status}
        className="rounded-input border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent"
      >
        {statuses.map((item) => (
          <option key={item.value} value={item.value}>
            {item.label}
          </option>
        ))}
      </select>
      <textarea
        name="managerComment"
        defaultValue={managerComment ?? ""}
        placeholder="Комментарий менеджера"
        className="min-h-20 rounded-input border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent"
      />
      <button className="rounded-button bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground">
        Сохранить
      </button>
    </form>
  );
}
