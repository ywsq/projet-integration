import { NextResponse } from "next/server";

const LLN_ID = "BE.NMBS.008811676";

export async function GET() {
  const url = new URL("https://api.irail.be/v1/liveboard/");
  url.search = new URLSearchParams({
    station: LLN_ID,
    arrdep: "departure", // uniquement les départs
    format: "json",
    lang: "fr",
  }).toString();

  try {
    const r = await fetch(url.toString(), {
      next: { revalidate: 20 },
      headers: { "User-Agent": "LLN-Display/1.0 (contact@example.com)" },
    });

    if (!r.ok) {
      console.error(`iRail liveboard error: ${r.status} ${r.statusText}`);
      return NextResponse.json({ error: `iRail error ${r.status}` }, { status: 502 });
    }

    const data = await r.json();
    console.log("✅ iRail liveboard response:", data);

    // Harmoniser la structure en tableau
    const departures = Array.isArray(data?.departures?.departure)
      ? data.departures.departure
      : data?.departures?.departure
      ? [data.departures.departure]
      : [];

    const rows = departures.map((d: any) => {
      const ts = Number(d.time) * 1000;
      const delay = Number(d.delay ?? 0);
      return {
        depEpoch: Number(d.time),
        depTime: new Date(ts).toLocaleTimeString("fr-BE", {
          hour: "2-digit",
          minute: "2-digit",
        }),
        delayMin: Math.round(delay / 60),
        canceled: String(d.canceled) === "1",
        platform: d.platform ?? null,
        vehicle: d.vehicle ?? null,
        direction: d.direction?.name ?? null,
      };
    });

    return NextResponse.json({
      station: data.station ?? "Louvain-la-Neuve",
      updatedAt: Date.now(),
      trains: rows,
    });
  } catch (error) {
    console.error("❌ iRail liveboard fetch error:", error);
    return NextResponse.json({ error: "Network error" }, { status: 500 });
  }
}
