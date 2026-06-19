import { CalendarDays, Edit3 } from "lucide-react";
import { Link } from "react-router-dom";
import { PageHeader } from "../components/PageHeader";
import { Badge } from "../components/ui/badge";
import { Card } from "../components/ui/card";
import { Select } from "../components/ui/select";
import { formatDate, isOverdue } from "../lib/utils";
import { useAppStore } from "../store/useAppStore";
import { taskStatuses, type Task } from "../types";

export function TasksPage() {
  const { data, saveEntity } = useAppStore();
  return (
    <>
      <PageHeader eyebrow="Execution" title="Task Board" description="A simple legal operations Kanban for work attached to matters, documents, and negotiated clauses." />
      <div className="grid gap-4 xl:grid-cols-4">{taskStatuses.map((status) => {
        const tasks = data.tasks.filter((task) => task.status === status);
        return <section key={status} className="min-w-0"><div className="mb-3 flex items-center justify-between"><h2 className="text-sm font-bold text-slate-800">{status}</h2><Badge>{tasks.length}</Badge></div><div className="space-y-3">{tasks.map((task) => { const matter = data.matters.find((item) => item.id === task.matterId); return <Card key={task.id} className="p-4"><div className="flex items-start justify-between gap-3"><p className="font-semibold leading-5 text-slate-900">{task.title}</p><Badge className={task.priority === "Urgent" ? "border-red-200 bg-red-50 text-red-700" : task.priority === "High" ? "border-orange-200 bg-orange-50 text-orange-700" : ""}>{task.priority}</Badge></div><Link to={`/matters/${task.matterId}?tab=tasks`} className="mt-2 block text-xs font-semibold text-teal-700">{matter?.clientName ?? "Unknown matter"}</Link><div className={`mt-4 flex items-center gap-1.5 text-xs ${isOverdue(task.dueDate) && task.status !== "Done" ? "font-semibold text-red-600" : "text-slate-500"}`}><CalendarDays className="h-3.5 w-3.5" /> {formatDate(task.dueDate)}</div><p className="mt-2 text-xs text-slate-500">{task.owner || "Unassigned"}{task.linkedClause ? ` · ${task.linkedClause}` : ""}</p><div className="mt-4 border-t border-slate-100 pt-3"><Select value={task.status} onChange={(event) => saveEntity("tasks", { ...task, status: event.target.value as Task["status"] })}>{taskStatuses.map((value) => <option key={value}>{value}</option>)}</Select></div></Card>; })}{!tasks.length ? <div className="rounded-2xl border border-dashed border-slate-300 p-6 text-center text-xs text-slate-400">No tasks in {status.toLowerCase()}.</div> : null}</div></section>;
      })}</div>
      <p className="mt-6 text-center text-xs text-slate-500"><Edit3 className="mr-1 inline h-3.5 w-3.5" /> Create and edit task details inside the relevant matter workspace.</p>
    </>
  );
}
