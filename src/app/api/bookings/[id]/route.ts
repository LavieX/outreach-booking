import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const bookingId = parseInt(id, 10);

    if (isNaN(bookingId)) {
      return NextResponse.json(
        { error: "Invalid booking ID" },
        { status: 400 }
      );
    }

    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: {
        educator: true,
        emailLogs: {
          orderBy: { sentAt: "desc" },
        },
      },
    });

    if (!booking) {
      return NextResponse.json(
        { error: "Booking not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(booking);
  } catch (error) {
    console.error("Error fetching booking:", error);
    return NextResponse.json(
      { error: "Failed to fetch booking" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const bookingId = parseInt(id, 10);

    if (isNaN(bookingId)) {
      return NextResponse.json(
        { error: "Invalid booking ID" },
        { status: 400 }
      );
    }

    const body = await request.json();

    // Build the update data, only including fields that are present in the body
    const updateData: Record<string, unknown> = {};

    const directFields = [
      "status",
      "programType",
      "isInternal",
      "format",
      "gradeLevel",
      "orderNumber",
      "educatorId",
      "schoolName",
      "schoolPhone",
      "schoolAddress",
      "city",
      "zipCode",
      "district",
      "contactName",
      "contactCell",
      "contactEmail",
      "totalSessions",
      "session1Start",
      "session1End",
      "session2Start",
      "session2End",
      "session3Start",
      "session3End",
      "session4Start",
      "session4End",
      "session5Start",
      "session5End",
      "totalStudents",
      "totalAdults",
      "specialRequests",
      "adminNotes",
      "bookingIssue",
      "calendarEventId",
    ];

    for (const field of directFields) {
      if (field in body) {
        updateData[field] = body[field];
      }
    }

    // Handle date fields
    const dateFields = [
      "programDateOption1",
      "programDateOption2",
      "confirmedDate",
      "confirmationSentAt",
      "followUpSentAt",
    ];

    for (const field of dateFields) {
      if (field in body) {
        updateData[field] = body[field] ? new Date(body[field]) : null;
      }
    }

    const booking = await prisma.booking.update({
      where: { id: bookingId },
      data: updateData,
      include: {
        educator: true,
        emailLogs: {
          orderBy: { sentAt: "desc" },
        },
      },
    });

    return NextResponse.json(booking);
  } catch (error) {
    console.error("Error updating booking:", error);
    return NextResponse.json(
      { error: "Failed to update booking" },
      { status: 500 }
    );
  }
}
