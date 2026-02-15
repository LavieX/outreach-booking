import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const status = searchParams.get("status");
    const educatorId = searchParams.get("educatorId");
    const programType = searchParams.get("programType");
    const search = searchParams.get("search");
    const dateFrom = searchParams.get("dateFrom");
    const dateTo = searchParams.get("dateTo");

    const where: Prisma.BookingWhereInput = {};

    if (status) {
      where.status = status;
    }

    if (educatorId) {
      where.educatorId = parseInt(educatorId, 10);
    }

    if (programType) {
      where.programType = programType;
    }

    if (search) {
      where.OR = [
        { schoolName: { contains: search } },
        { contactName: { contains: search } },
        { contactEmail: { contains: search } },
        { orderNumber: { contains: search } },
      ];
    }

    if (dateFrom || dateTo) {
      where.confirmedDate = {};
      if (dateFrom) {
        where.confirmedDate.gte = new Date(dateFrom);
      }
      if (dateTo) {
        where.confirmedDate.lte = new Date(dateTo);
      }
    }

    const bookings = await prisma.booking.findMany({
      where,
      include: {
        educator: true,
        emailLogs: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json(bookings);
  } catch (error) {
    console.error("Error fetching bookings:", error);
    return NextResponse.json(
      { error: "Failed to fetch bookings" },
      { status: 500 }
    );
  }
}

function generateOrderNumber(): string {
  const num = Math.floor(10000 + Math.random() * 90000);
  return `OB-${num}`;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Auto-generate order number if not provided (e.g., from public form)
    let orderNumber = body.orderNumber ?? null;
    if (!orderNumber) {
      // Generate a unique order number, retrying if it collides
      for (let attempt = 0; attempt < 10; attempt++) {
        const candidate = generateOrderNumber();
        const existing = await prisma.booking.findFirst({
          where: { orderNumber: candidate },
        });
        if (!existing) {
          orderNumber = candidate;
          break;
        }
      }
    }

    const booking = await prisma.booking.create({
      data: {
        status: body.status ?? "New",
        programType: body.programType,
        isInternal: body.isInternal ?? false,
        format: body.format ?? "In-person",
        gradeLevel: body.gradeLevel,
        programDateOption1: body.programDateOption1
          ? new Date(body.programDateOption1)
          : null,
        programDateOption2: body.programDateOption2
          ? new Date(body.programDateOption2)
          : null,
        confirmedDate: body.confirmedDate
          ? new Date(body.confirmedDate)
          : null,
        orderNumber,
        educatorId: body.educatorId ?? null,
        schoolName: body.schoolName,
        schoolPhone: body.schoolPhone ?? null,
        schoolAddress: body.schoolAddress ?? null,
        city: body.city ?? null,
        zipCode: body.zipCode ?? null,
        district: body.district ?? null,
        contactName: body.contactName,
        contactCell: body.contactCell ?? null,
        contactEmail: body.contactEmail,
        totalSessions: body.totalSessions ?? 1,
        session1Start: body.session1Start ?? null,
        session1End: body.session1End ?? null,
        session2Start: body.session2Start ?? null,
        session2End: body.session2End ?? null,
        session3Start: body.session3Start ?? null,
        session3End: body.session3End ?? null,
        session4Start: body.session4Start ?? null,
        session4End: body.session4End ?? null,
        session5Start: body.session5Start ?? null,
        session5End: body.session5End ?? null,
        totalStudents: body.totalStudents ?? null,
        totalAdults: body.totalAdults ?? null,
        specialRequests: body.specialRequests ?? null,
        adminNotes: body.adminNotes ?? null,
        bookingIssue: body.bookingIssue ?? null,
      },
      include: {
        educator: true,
      },
    });

    return NextResponse.json(booking, { status: 201 });
  } catch (error) {
    console.error("Error creating booking:", error);
    return NextResponse.json(
      { error: "Failed to create booking" },
      { status: 500 }
    );
  }
}
