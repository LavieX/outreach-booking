import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const educatorId = parseInt(id, 10);

    if (isNaN(educatorId)) {
      return NextResponse.json(
        { error: "Invalid educator ID" },
        { status: 400 }
      );
    }

    const educator = await prisma.educator.findUnique({
      where: { id: educatorId },
      include: {
        _count: {
          select: { bookings: true },
        },
      },
    });

    if (!educator) {
      return NextResponse.json(
        { error: "Educator not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(educator);
  } catch (error) {
    console.error("Error fetching educator:", error);
    return NextResponse.json(
      { error: "Failed to fetch educator" },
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
    const educatorId = parseInt(id, 10);

    if (isNaN(educatorId)) {
      return NextResponse.json(
        { error: "Invalid educator ID" },
        { status: 400 }
      );
    }

    const body = await request.json();
    const updateData: Record<string, unknown> = {};

    const allowedFields = ["name", "email"];

    for (const field of allowedFields) {
      if (field in body) {
        updateData[field] = body[field];
      }
    }

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json(
        { error: "No valid fields to update" },
        { status: 400 }
      );
    }

    const educator = await prisma.educator.update({
      where: { id: educatorId },
      data: updateData,
      include: {
        _count: {
          select: { bookings: true },
        },
      },
    });

    return NextResponse.json(educator);
  } catch (error) {
    console.error("Error updating educator:", error);
    return NextResponse.json(
      { error: "Failed to update educator" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const educatorId = parseInt(id, 10);

    if (isNaN(educatorId)) {
      return NextResponse.json(
        { error: "Invalid educator ID" },
        { status: 400 }
      );
    }

    // Check for active bookings (Confirmed or Follow-Up Sent)
    const activeBookingCount = await prisma.booking.count({
      where: {
        educatorId: educatorId,
        status: {
          in: ["Confirmed", "Follow-Up Sent"],
        },
      },
    });

    if (activeBookingCount > 0) {
      return NextResponse.json(
        {
          error: `Cannot delete educator with ${activeBookingCount} active booking(s). Reassign or complete their bookings first.`,
        },
        { status: 409 }
      );
    }

    // Remove educator from any remaining bookings before deleting
    await prisma.booking.updateMany({
      where: { educatorId: educatorId },
      data: { educatorId: null },
    });

    await prisma.educator.delete({
      where: { id: educatorId },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting educator:", error);
    return NextResponse.json(
      { error: "Failed to delete educator" },
      { status: 500 }
    );
  }
}
