"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { FileText, Loader2, Plus, Trash2, Upload } from "lucide-react";
import type { InternshipProgram, Task } from "@/lib/types/database";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { formatDate } from "@/lib/utils";

export function AdminTasks({
  tasks,
  programs,
}: {
  tasks: Task[];
  programs: InternshipProgram[];
}) {
  const router = useRouter();
  const [selectedTaskId, setSelectedTaskId] = useState<string>(
    tasks[0]?.id || "new"
  );

  const initialTask = tasks.find((t) => t.id === selectedTaskId);

  const [programId, setProgramId] = useState(
    initialTask?.program_id || programs[0]?.id || ""
  );
  const [title, setTitle] = useState(initialTask?.title || "");
  const [description, setDescription] = useState(
    initialTask?.description || ""
  );
  const [deadline, setDeadline] = useState(
    initialTask?.deadline ? initialTask.deadline.slice(0, 10) : ""
  );
  const [isActive, setIsActive] = useState(initialTask?.is_active ?? true);
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [fileInputKey, setFileInputKey] = useState(0);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const selectTask = (taskOrNew: Task | "new") => {
    if (taskOrNew === "new") {
      setSelectedTaskId("new");
      setProgramId(programs[0]?.id || "");
      setTitle("");
      setDescription("");
      setDeadline("");
      setIsActive(true);
      setPdfFile(null);
    } else {
      setSelectedTaskId(taskOrNew.id);
      setProgramId(taskOrNew.program_id);
      setTitle(taskOrNew.title);
      setDescription(taskOrNew.description);
      setDeadline(taskOrNew.deadline ? taskOrNew.deadline.slice(0, 10) : "");
      setIsActive(taskOrNew.is_active);
      setPdfFile(null);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    try {
      const fd = new FormData();
      fd.append(
        "payload",
        JSON.stringify({
          id: selectedTaskId === "new" ? undefined : selectedTaskId,
          program_id: programId,
          title,
          description,
          deadline: deadline || null,
          is_active: isActive,
        })
      );
      if (pdfFile) {
        fd.append("pdf", pdfFile);
      }

      const res = await fetch("/api/admin/tasks", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({
          type: "error",
          text: data.error || "Failed to save task.",
        });
      } else {
        setFeedback({
          type: "success",
          text: "Task details and PDF saved successfully.",
        });
        if (data.taskId) {
          setSelectedTaskId(data.taskId);
        }
        setPdfFile(null);
        setFileInputKey((k) => k + 1);
        router.refresh();
      }
    } catch {
      setFeedback({ type: "error", text: "Network error." });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteTask = async () => {
    if (selectedTaskId === "new") return;
    setDeleting(true);
    setFeedback(null);
    try {
      const res = await fetch(
        `/api/admin/tasks?id=${encodeURIComponent(selectedTaskId)}`,
        { method: "DELETE" }
      );
      const data = await res.json();
      if (!res.ok) {
        setFeedback({
          type: "error",
          text: data.error || "Unable to delete task.",
        });
      } else {
        setFeedback({ type: "success", text: "Task deleted." });
        selectTask("new");
        router.refresh();
      }
    } catch {
      setFeedback({ type: "error", text: "Network error." });
    } finally {
      setDeleting(false);
      setConfirmDeleteOpen(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-[#0B2545]">
            Task Management
          </h2>
          <p className="text-sm text-slate-600">
            Upload or replace task PDFs, update titles and descriptions, set
            deadlines, and toggle intern access.
          </p>
        </div>
        <Button variant="primary" onClick={() => selectTask("new")}>
          <Plus className="h-4 w-4" />
          Add Task
        </Button>
      </div>

      {feedback && (
        <Alert variant={feedback.type === "error" ? "destructive" : "success"}>
          <AlertDescription>{feedback.text}</AlertDescription>
        </Alert>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Task list */}
        <div className="lg:col-span-5 space-y-3">
          {tasks.map((task) => {
            const prog = programs.find((p) => p.id === task.program_id);
            const active = selectedTaskId === task.id;
            return (
              <button
                key={task.id}
                type="button"
                onClick={() => selectTask(task)}
                className={`w-full text-left rounded-xl border p-4 transition-all cursor-pointer ${
                  active
                    ? "border-sky-500 bg-sky-50/80 ring-1 ring-sky-500"
                    : "border-sky-100 bg-white hover:border-sky-300"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-sky-700">
                    {prog?.title || "Program"}
                  </span>
                  <Badge variant={task.is_active ? "success" : "outline"}>
                    {task.is_active ? "Active" : "Disabled"}
                  </Badge>
                </div>
                <p className="mt-1 font-bold text-sm text-[#0B2545]">
                  {task.title}
                </p>
                <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
                  <span>
                    {task.pdf_path ? "PDF Uploaded" : "No PDF uploaded"}
                  </span>
                  <span>
                    {task.deadline
                      ? `Due ${formatDate(task.deadline)}`
                      : "No deadline"}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Editor */}
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-sky-600" />
              {selectedTaskId === "new" ? "Create New Task" : "Edit Task"}
            </CardTitle>
            <CardDescription>
              Only interns with an Approved enrollment for the selected program
              can download this task PDF.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="space-y-1.5">
                <Label>Internship Program *</Label>
                <Select
                  value={programId}
                  onChange={(e) => setProgramId(e.target.value)}
                >
                  {programs.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label>Task Title *</Label>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label>Task Description *</Label>
                <Textarea
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>Submission Deadline</Label>
                  <Input
                    type="date"
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                  />
                </div>
                <label className="flex items-center gap-2 text-sm font-medium text-[#0B2545] pt-6 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="h-4 w-4 rounded"
                  />
                  Enable task access for approved interns
                </label>
              </div>

              <div className="space-y-1.5">
                <Label>Upload / Replace Task PDF (.pdf, max 20 MB)</Label>
                <Input
                  key={fileInputKey}
                  type="file"
                  accept="application/pdf,.pdf"
                  onChange={(e) => setPdfFile(e.target.files?.[0] ?? null)}
                />
                {initialTask?.pdf_path && selectedTaskId !== "new" && (
                  <div className="pt-1 flex items-center justify-between text-xs text-slate-600">
                    <span>Current file: {initialTask.pdf_path.split("/").pop()}</span>
                    <a
                      href={`/api/intern/tasks/${initialTask.id}/download`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-sky-700 hover:underline"
                    >
                      Preview Current PDF
                    </a>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-3">
                <Button type="submit" variant="primary" disabled={saving}>
                  {saving ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Saving Task...
                    </>
                  ) : (
                    <>
                      <Upload className="h-4 w-4" />
                      Save Task
                    </>
                  )}
                </Button>
                {selectedTaskId !== "new" && (
                  <Button
                    type="button"
                    variant="destructive"
                    disabled={deleting}
                    onClick={() => setConfirmDeleteOpen(true)}
                  >
                    <Trash2 className="h-4 w-4" />
                    Delete Task
                  </Button>
                )}
              </div>
            </form>
          </CardContent>
        </Card>
      </div>

      <ConfirmDialog
        open={confirmDeleteOpen}
        onOpenChange={setConfirmDeleteOpen}
        title="Delete Task"
        description="Are you sure you want to delete this task and remove it from intern access? Existing intern submissions remain preserved unless cascade-removed."
        confirmLabel="Delete Task"
        loading={deleting}
        onConfirm={handleDeleteTask}
      />
    </div>
  );
}
