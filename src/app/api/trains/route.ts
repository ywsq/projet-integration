import { NextResponse } from "next/server";

type Connection = {
  departure: { time: string; station: string; platform?: string };
  arrival: { time: string; station: string; platform?: string };
  duration: string; // en secondes (string)
  vehicle?: string;
};

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const from = searchParams.get("from") ?? "Louvain-la-Neuve-Université";
  const to = searchParams.get("to") ?? "Ottignies";
  const results = searchParams.get("results") ?? "3";

  const url = new URL("https://api.irail.be/connections/");
  url.search = new URLSearchParams({
    from,
    to,
    results,
    format: "json",
    lang: "fr",
    alerts: "true",
  }).toString();

  try {
    const r = await fetch(url.toString(), {
      // iRail est public; on force le cache court pour de la fraicheur
      next: { revalidate: 30 },
      headers: { "User-Agent": "LouvainLaNeuve-Display/1.0" },
    });

    if (!r.ok) {
      console.error(`iRail API error: ${r.status} ${r.statusText}`);
      return NextResponse.json({ error: "iRail error" }, { status: 502 });
    }

    const data = await r.json();
    console.log("✅ iRail API response:", data);
    
    // data.connections.connection est un tableau
    return NextResponse.json(data);
  } catch (error) {
    console.error("❌ iRail API fetch error:", error);
    return NextResponse.json({ error: "Network error" }, { status: 500 });
  }
}
