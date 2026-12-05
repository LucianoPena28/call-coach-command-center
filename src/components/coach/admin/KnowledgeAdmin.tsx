import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRef, useState, type FormEvent } from "react";
import { BookOpenText, FileUp, Plus, Tags, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { EmptyState } from "@/components/coach/common/EmptyState";
import { Panel } from "@/components/coach/common/Panel";
import { ListSkeleton, RequestError } from "@/components/coach/common/RequestState";
import { StatusPill } from "@/components/coach/common/StatusDot";
import { api, qk } from "@/lib/coach/api";
import type { KbEntry } from "@/lib/coach/types";

const blank = { title: "", tags: "", prompt: "" };

export function KnowledgeAdmin() {
  const qc = useQueryClient();
  const kbQ = useQuery({ queryKey: ["kb"], queryFn: api.kb });
  const [form, setForm] = useState(blank);
  const [file, setFile] = useState<File | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [deleting, setDeleting] = useState<KbEntry | null>(null);

  const add = useMutation({
    mutationFn: api.addKb,
    onSuccess: () => {
      setForm(blank);
      toast.success("Knowledge prompt added");
      void qc.invalidateQueries({ queryKey: ["kb"] });
    },
    onError: () => toast.error("Couldn't add knowledge prompt"),
  });
  const remove = useMutation({
    mutationFn: api.deleteKb,
    onSuccess: () => {
      setDeleting(null);
      toast.success("Knowledge prompt deleted");
      void qc.invalidateQueries({ queryKey: ["kb"] });
    },
    onError: () => toast.error("Couldn't delete knowledge prompt"),
  });
  const importFile = useMutation({
    mutationFn: api.importKb,
    onSuccess: () => {
      setFile(null);
      if (fileRef.current) fileRef.current.value = "";
      toast.success("Knowledge base import completed");
      void qc.invalidateQueries({ queryKey: ["kb"] });
    },
    onError: () => toast.error("Couldn't import knowledge base"),
  });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    add.mutate({ title: form.title.trim(), tags: form.tags.trim(), prompt: form.prompt.trim() });
  };

  return (
    <div className="grid items-start gap-4 xl:grid-cols-[340px_minmax(0,1fr)]">
      <div className="space-y-4">
        <Panel title="Add calibration prompt" icon={<Plus className="size-4" />}>
          <form onSubmit={submit} className="space-y-3">
            <div>
              <label htmlFor="kb-title" className="eyebrow">
                Topic title
              </label>
              <Input
                id="kb-title"
                required
                value={form.title}
                onChange={(event) => setForm({ ...form, title: event.target.value })}
                className="mt-1.5 bg-surface-1"
                placeholder="Transportation barriers"
              />
            </div>
            <div>
              <label htmlFor="kb-tags" className="eyebrow">
                Comma-separated tags
              </label>
              <Input
                id="kb-tags"
                required
                value={form.tags}
                onChange={(event) => setForm({ ...form, tags: event.target.value })}
                className="mt-1.5 bg-surface-1"
                placeholder="adherence, access"
              />
            </div>
            <div>
              <label htmlFor="kb-prompt" className="eyebrow">
                Open-ended prompt
              </label>
              <Textarea
                id="kb-prompt"
                required
                value={form.prompt}
                onChange={(event) => setForm({ ...form, prompt: event.target.value })}
                className="mt-1.5 min-h-28 resize-y bg-surface-1"
                placeholder="What makes it hard to…"
              />
            </div>
            <Button type="submit" size="sm" className="w-full" disabled={add.isPending}>
              <Plus /> {add.isPending ? "Adding…" : "Add prompt"}
            </Button>
          </form>
        </Panel>
        <Panel title="Import knowledge base" icon={<FileUp className="size-4" />} delay={50}>
          <p className="mb-3 text-xs leading-relaxed text-muted-foreground">
            Upload a JSON or text export through the existing import endpoint.
          </p>
          <Input
            ref={fileRef}
            type="file"
            accept=".json,.txt,application/json,text/plain"
            onChange={(event) => setFile(event.target.files?.[0] ?? null)}
            className="h-auto bg-surface-1 py-2 text-xs file:mr-3 file:rounded file:bg-surface-3 file:px-2 file:py-1"
            aria-label="Knowledge base import file"
          />
          <Button
            variant="outline"
            size="sm"
            className="mt-3 w-full"
            disabled={!file || importFile.isPending}
            onClick={() => file && importFile.mutate(file)}
          >
            <FileUp /> {importFile.isPending ? "Importing…" : "Import file"}
          </Button>
        </Panel>
      </div>

      <Panel
        title="Knowledge base prompts"
        icon={<BookOpenText className="size-4" />}
        actions={
          kbQ.data ? <StatusPill tone="idle">FTS5 · {kbQ.data.length}</StatusPill> : undefined
        }
        delay={70}
      >
        {kbQ.isPending ? (
          <ListSkeleton />
        ) : kbQ.isError ? (
          <RequestError label="knowledge prompts" onRetry={() => void kbQ.refetch()} />
        ) : kbQ.data.length === 0 ? (
          <EmptyState
            icon={<BookOpenText className="size-5" />}
            title="No knowledge prompts"
            hint="Add a prompt or import an existing knowledge base."
          />
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {kbQ.data.map((entry, index) => (
              <article
                key={entry.id}
                className="animate-rise-in flex min-w-0 flex-col rounded-lg border border-border/70 bg-surface-1 p-4 transition-colors hover:border-primary/30"
                style={{ animationDelay: `${Math.min(index * 45, 225)}ms` }}
              >
                <div className="flex items-start gap-3">
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-semibold">{entry.title}</h3>
                    <div className="mt-1 font-mono text-[10px] text-muted-foreground">
                      {entry.id}
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-8 text-muted-foreground hover:text-destructive"
                    onClick={() => setDeleting(entry)}
                    aria-label={`Delete ${entry.title}`}
                  >
                    <Trash2 />
                  </Button>
                </div>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">
                  {entry.prompt}
                </p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {entry.tags
                    .split(",")
                    .map((tag) => tag.trim())
                    .filter(Boolean)
                    .map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1 rounded-md bg-surface-2 px-2 py-1 text-[10px] text-muted-foreground"
                      >
                        <Tags className="size-2.5" />
                        {tag}
                      </span>
                    ))}
                </div>
              </article>
            ))}
          </div>
        )}
      </Panel>

      <AlertDialog
        open={deleting !== null}
        onOpenChange={(open) => {
          if (!open && !remove.isPending) setDeleting(null);
        }}
      >
        <AlertDialogContent className="border-border bg-popover">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete “{deleting?.title}”?</AlertDialogTitle>
            <AlertDialogDescription>
              This prompt will no longer be available to Copilot or calibration searches.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={remove.isPending}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              disabled={remove.isPending}
              onClick={(event) => {
                event.preventDefault();
                if (deleting) remove.mutate(deleting.id);
              }}
            >
              {remove.isPending ? "Deleting…" : "Delete prompt"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
