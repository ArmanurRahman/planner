import { NextResponse } from "next/server";
import type { Collection } from "mongodb";
import { getMongoDb } from "@/lib/mongodb";

type DailyStudyLog = {
  date: string;
  minutesStudied: number;
  notes: string;
  createdAt: Date;
  updatedAt: Date;
};

let dateIndexPromise: Promise<string> | undefined;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isValidDateKey(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year
    && date.getUTCMonth() === month - 1
    && date.getUTCDate() === day;
}

function ensureDateIndex(collection: Collection<DailyStudyLog>) {
  dateIndexPromise ??= collection.createIndex({ date: 1 }, { unique: true }).catch((error: unknown) => {
    dateIndexPromise = undefined;
    throw error;
  });
  return dateIndexPromise;
}

function databaseUnavailable(error: unknown) {
  console.error("Daily study log database request failed:", error);
  return NextResponse.json(
    { error: "Daily study log storage is unavailable. Check the MongoDB connection." },
    { status: 503 },
  );
}

export async function GET() {
  try {
    const collection = (await getMongoDb()).collection<DailyStudyLog>("studyDailyLogs");
    const logs = await collection
      .find({}, { projection: { _id: 0, date: 1, minutesStudied: 1, notes: 1 } })
      .sort({ date: -1 })
      .limit(30)
      .toArray();
    return NextResponse.json({ logs });
  } catch (error) {
    return databaseUnavailable(error);
  }
}

export async function PUT(request: Request) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  if (!isRecord(payload)) {
    return NextResponse.json({ error: "Request body must be an object." }, { status: 400 });
  }

  const { date, minutesStudied, notes } = payload;
  if (
    !isValidDateKey(date)
    || typeof minutesStudied !== "number"
    || !Number.isInteger(minutesStudied)
    || minutesStudied < 1
    || minutesStudied > 1440
    || typeof notes !== "string"
    || notes.length > 1000
  ) {
    return NextResponse.json(
      { error: "Provide a valid date, 1–1440 study minutes, and notes up to 1000 characters." },
      { status: 400 },
    );
  }

  try {
    const collection = (await getMongoDb()).collection<DailyStudyLog>("studyDailyLogs");
    await ensureDateIndex(collection);
    const now = new Date();
    await collection.updateOne(
      { date },
      {
        $set: { minutesStudied, notes, updatedAt: now },
        $setOnInsert: { createdAt: now },
      },
      { upsert: true },
    );

    return NextResponse.json({
      log: { date, minutesStudied, notes },
    });
  } catch (error) {
    return databaseUnavailable(error);
  }
}
