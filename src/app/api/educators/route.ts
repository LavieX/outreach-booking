import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const educators = await prisma.educator.findMany({
      include: {
        _count: {
          select: { bookings: true },
        },
      },
      orderBy: {
        name: "asc",
      },
    });

    return NextResponse.json(educators);
  } catch (error) {
    console.error("Error fetching educators:", error);
    return NextResponse.json(
      { error: "Failed to fetch educators" },
      { status: 500 }
    );
  }
}
