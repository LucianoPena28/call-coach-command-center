import { useQuery } from "@tanstack/react-query";
import { Download, MonitorDown, Cpu, Radio } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { api, qk } from "@/lib/coach/api";
import { fmtBytes } from "@/lib/coach/format";
import { useCoach } from "@/lib/coach/store";
import { SkeletonBlock } from "../common/EmptyState";

export function InstallerDialog() {
  const { ui, setUi, mode } = useCoach();
  const info = useQuery({
    queryKey: qk.installer,
    queryFn: api.installerInfo,
    enabled: ui.installer,
  });
  return (
    <Dialog open={ui.installer} onOpenChange={(o) => setUi({ installer: o })}>
      <DialogContent className="max-w-lg border-border bg-popover">
        <div className="mb-1 grid size-11 place-items-center rounded-xl bg-primary/15 text-primary">
          <MonitorDown className="size-5" />
        </div>
        <DialogTitle>Windows desktop companion</DialogTitle>
        <DialogDescription>
          Captures dual-channel 16 kHz audio (mic + system loopback) and streams it securely to the
          coaching service.
        </DialogDescription>
        <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
          <div className="flex items-center gap-2 rounded-lg border border-border bg-surface-1 p-3">
            <Radio className="size-4 text-agent" /> Channel 0 · Agent
          </div>
          <div className="flex items-center gap-2 rounded-lg border border-border bg-surface-1 p-3">
            <Cpu className="size-4 text-caller" /> Channel 1 · Caller
          </div>
        </div>
        <div className="rounded-lg border border-border bg-surface-1 p-3 text-xs">
          {info.isPending ? (
            <div className="space-y-2">
              <SkeletonBlock className="h-3 w-2/3" />
              <SkeletonBlock className="h-3 w-1/2" />
            </div>
          ) : info.data?.available ? (
            <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1">
              <dt className="text-muted-foreground">File</dt>
              <dd className="truncate font-mono">{info.data.filename}</dd>
              <dt className="text-muted-foreground">Size</dt>
              <dd className="font-mono">{fmtBytes(info.data.size_bytes)}</dd>
              <dt className="text-muted-foreground">SHA-256</dt>
              <dd className="truncate font-mono">{info.data.sha256}</dd>
            </dl>
          ) : (
            <p className="text-muted-foreground">
              The installer isn't available on this server yet. Ask an administrator to publish it.
            </p>
          )}
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setUi({ installer: false })}>
            Later
          </Button>
          {info.data?.available &&
            (mode === "mock" ? (
              <Button disabled title="Download is available when connected to your server">
                <Download /> Download
              </Button>
            ) : (
              <Button asChild>
                <a href={api.installerDownloadUrl} download>
                  <Download /> Download
                </a>
              </Button>
            ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
