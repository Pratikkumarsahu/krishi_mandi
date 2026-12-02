import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth";
import { getPrices } from "@/lib/prices";

const ALLOWED_DAYS = new Set([30, 90, 180]);

/**
 * GET /api/prices/history?crop&state&district&days=30|90|180
 * Protected route: returns sorted daily price points and summary statistics.
 */
export async function GET(request) {
  const authUser = await getAuthenticatedUser();
  if (!authUser) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const crop = searchParams.get("crop")?.trim() || "";
    const state = searchParams.get("state")?.trim() || "";
    const district = searchParams.get("district")?.trim() || "";
    const daysParam = searchParams.get("days");
    const days = daysParam ? Number(daysParam) : 30;

    // 1. Validate query parameters
    if (!crop || !state) {
      return NextResponse.json(
        { error: "Both 'crop' and 'state' query parameters are required." },
        { status: 400 }
      );
    }

    if (!ALLOWED_DAYS.has(days)) {
      return NextResponse.json(
        { error: "Parameter 'days' must be one of 30, 90, or 180." },
        { status: 400 }
      );
    }

    // 2. Load records for the requested window
    const { data, source } = await getPrices({
      crop,
      state,
      district,
      days,
      preferDistrict: true,
    });

    if (!data || data.length === 0) {
      return NextResponse.json(
        {
          found: false,
          source,
          crop,
          state,
          district,
          days,
          series: [],
          stats: null,
        },
        { status: 200 }
      );
    }

    // 3. Aggregate daily min, modal, and max values across markets
    const byDate = new Map();
    for (const rec of data) {
      if (!byDate.has(rec.date)) {
        byDate.set(rec.date, { minPrices: [], maxPrices: [], modalPrices: [] });
      }
      const bucket = byDate.get(rec.date);
      bucket.minPrices.push(rec.minPrice);
      bucket.maxPrices.push(rec.maxPrice);
      bucket.modalPrices.push(rec.modalPrice);
    }

    const series = Array.from(byDate.keys())
      .sort()
      .map((date) => {
        const bucket = byDate.get(date);
        const modalAvg = Math.round(
          bucket.modalPrices.reduce((s, n) => s + n, 0) / bucket.modalPrices.length
        );
        return {
          date,
          modalPrice: modalAvg,
          minPrice: Math.min(...bucket.minPrices),
          maxPrice: Math.max(...bucket.maxPrices),
        };
      });

    // 4. Compute summary stats over the historical modal price series
    const modalValues = series.map((pt) => pt.modalPrice);
    const highest = Math.max(...modalValues);
    const lowest = Math.min(...modalValues);
    const average = Math.round(modalValues.reduce((s, n) => s + n, 0) / modalValues.length);
    const first = modalValues[0];
    const last = modalValues[modalValues.length - 1];
    const changePercent =
      series.length >= 2 && first > 0
        ? Number((((last - first) / first) * 100).toFixed(1))
        : 0;

    return NextResponse.json(
      {
        found: true,
        source,
        crop,
        state,
        district,
        days,
        series,
        stats: {
          highest,
          lowest,
          average,
          changePercent,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Price history route error:", error);
    return NextResponse.json(
      { error: "Unable to load price history right now." },
      { status: 500 }
    );
  }
}
