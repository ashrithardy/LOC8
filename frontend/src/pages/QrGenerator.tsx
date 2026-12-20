import { useState } from "react";
import { QRCodeCanvas, QRCodeSVG } from "qrcode.react";
import { toast } from "sonner";
import { Download, Printer, QrCode as QrCodeIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const PRESETS = [
  { id: "site", label: "Full site — every room", path: "/" },
  { id: "block1", label: "Block 1 rooms", path: "/search?block=1" },
  { id: "block2", label: "Block 2 rooms", path: "/search?block=2" },
  { id: "canteen", label: "Canteen & dining hall", path: "/search?q=canteen" },
  { id: "exam", label: "Examination branch", path: "/search?q=1003" },
];

export default function QrGenerator() {
  const [presetId, setPresetId] = useState("site");
  const [customUrl, setCustomUrl] = useState("");

  const preset = PRESETS.find((p) => p.id === presetId) ?? PRESETS[0];
  const target = customUrl.trim() !== "" ? customUrl.trim() : `${window.location.origin}${preset.path}`;

  const downloadPng = () => {
    const canvas = document.querySelector<HTMLCanvasElement>("#qr-hidden-canvas canvas");
    if (!canvas) {
      toast.error("Could not render the QR image");
      return;
    }
    const link = document.createElement("a");
    link.href = canvas.toDataURL("image/png");
    link.download = `loc8-qr-${presetId}.png`;
    link.click();
    toast.success("QR code downloaded");
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8">
      <div className="max-w-2xl">
        <h1 className="font-heading text-3xl font-bold tracking-tight">QR signage studio</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Generate a scannable QR code, print the sign, and pin it up near lifts, stairwells and the
          campus entrance. Scanning opens LOC8 straight on the visitor's phone.
        </p>
      </div>

      <div className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,380px)]">
        {/* Controls */}
        <div className="space-y-5 print:hidden" data-testid="qr-controls">
          <div className="grid gap-2">
            <Label>What should the code open?</Label>
            <Select value={presetId} onValueChange={(value: string) => setPresetId(value)}>
              <SelectTrigger data-testid="qr-preset-select" className="w-full sm:max-w-sm">
                <SelectValue>{(v: string) => PRESETS.find((p) => p.id === v)?.label ?? v}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {PRESETS.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="qr-custom-url-input">Or point it at any link (optional)</Label>
            <Input
              id="qr-custom-url-input"
              data-testid="qr-custom-url-input"
              value={customUrl}
              onChange={(e) => setCustomUrl(e.target.value)}
              placeholder={`${window.location.origin}/search?q=1101`}
              inputMode="url"
            />
            <p className="text-xs text-muted-foreground">
              Leave empty to use the selected preset. The QR regenerates as you type.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button data-testid="qr-print-button" onClick={() => window.print()}>
              <Printer className="size-4" />
              Print sign
            </Button>
            <Button variant="outline" data-testid="qr-download-button" onClick={downloadPng}>
              <Download className="size-4" />
              Download PNG
            </Button>
          </div>

          <div className="rounded-xl border bg-card p-4 text-sm leading-relaxed text-muted-foreground">
            <p className="flex items-center gap-2 font-medium text-foreground">
              <QrCodeIcon className="size-4 text-primary" />
              Placement tips
            </p>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>Print at A5 or larger and keep the code at eye level.</li>
              <li>Good spots: campus gate, lift lobbies, stairwell landings, block entrances.</li>
              <li>Each preset deep-links to a filtered view — pick the one matching the spot.</li>
            </ul>
          </div>
        </div>

        {/* Printable signage */}
        <div
          id="signage-print"
          data-testid="qr-signage-card"
          className="mx-auto w-full max-w-sm rounded-2xl border-2 border-slate-900 bg-white p-6 text-center text-slate-900 shadow-lg"
        >
          <p className="text-[11px] font-bold uppercase tracking-[0.2em]">
            Gokaraju Lailavathi
            <br />
            Engineering College
          </p>
          <div className="my-4 border-t-2 border-dashed border-slate-300" />
          <p className="font-heading text-xl font-bold uppercase leading-tight tracking-tight">
            Scan to locate
            <br />
            rooms &amp; labs
          </p>
          <div className="mx-auto mt-5 w-fit rounded-xl border-2 border-slate-900 p-3">
            <QRCodeSVG value={target} size={200} fgColor="#0F172A" bgColor="#FFFFFF" data-testid="qr-svg" />
          </div>
          <p className="mt-4 text-xs font-medium text-slate-600">
            Point your phone camera at the code
          </p>
          <p className="mt-3 border-t border-slate-200 pt-3 text-[10px] uppercase tracking-[0.18em] text-slate-500">
            LOC8 · Campus Wayfinder
          </p>
        </div>
      </div>

      {/* High-res canvas kept off-screen, used for the PNG download */}
      <div id="qr-hidden-canvas" className="hidden print:hidden" aria-hidden="true">
        <QRCodeCanvas value={target} size={1024} fgColor="#0F172A" bgColor="#FFFFFF" />
      </div>
    </div>
  );
}
