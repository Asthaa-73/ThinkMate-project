import { NextResponse } from "next/server";
import { getTutorAvailability } from "@/lib/tutorEngine";

export async function GET() {
  const availability = getTutorAvailability();
  return NextResponse.json(availability);
}
