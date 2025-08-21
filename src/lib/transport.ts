export type LiveboardRow = {
  depEpoch: number;
  depTime: string;
  delayMin: number;
  canceled: boolean;
  platform: string | null;
  vehicle: string | null;
  direction: string | null;
};

export type LiveboardResponse = {
  station: string;
  updatedAt: number;
  trains: LiveboardRow[];
};

export async function getLiveboard(): Promise<LiveboardResponse> {
  const r = await fetch("/api/trains/lln-liveboard", { cache: "no-store" });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r.json();
}
