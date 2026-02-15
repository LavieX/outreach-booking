import { NextRequest, NextResponse } from "next/server";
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

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const { name, email } = body;

    if (!name || !email) {
      return NextResponse.json(
        { error: "Name and email are required" },
        { status: 400 }
      );
    }

    const educator = await prisma.educator.create({
      data: { name, email },
      include: {
        _count: {
          select: { bookings: true },
        },
      },
    });

    return NextResponse.json(educator, { status: 201 });
  } catch (error) {
    console.error("Error creating educator:", error);
    return NextResponse.json(
      { error: "Failed to create educator" },
      { status: 500 }
    );
  }
}
