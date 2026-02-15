import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(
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

    // Fetch the booking with educator details
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: { educator: true },
    });

    if (!booking) {
      return NextResponse.json(
        { error: "Booking not found" },
        { status: 404 }
      );
    }

    // Find the matching email template
    const template = await prisma.emailTemplate.findUnique({
      where: { programType: booking.programType },
    });

    if (!template) {
      return NextResponse.json(
        { error: `No email template found for program type: ${booking.programType}` },
        { status: 404 }
      );
    }

    // Build the email subject by replacing merge fields
    const confirmedDateStr = booking.confirmedDate
      ? booking.confirmedDate.toLocaleDateString("en-US", {
          weekday: "long",
          year: "numeric",
          month: "long",
          day: "numeric",
        })
      : "TBD";

    const emailSubject = template.subject
      .replace("{{schoolName}}", booking.schoolName)
      .replace("{{programDate}}", confirmedDateStr);

    // Mock: Log the email send (in production, this would send via Gmail API)
    console.log("=== MOCK EMAIL SEND ===");
    console.log(`To: ${booking.contactEmail}`);
    console.log(`Subject: ${emailSubject}`);
    console.log(`Template: ${template.templateName}`);
    console.log("=== END MOCK EMAIL ===");

    // Mock: Log the calendar event creation (in production, this would use Google Calendar API)
    const mockCalendarEventId = `cal_${Date.now()}`;
    console.log("=== MOCK CALENDAR EVENT ===");
    console.log(`Event: ${booking.programType} at ${booking.schoolName}`);
    console.log(`Date: ${confirmedDateStr}`);
    console.log(`Calendar Event ID: ${mockCalendarEventId}`);
    console.log("=== END MOCK CALENDAR ===");

    const now = new Date();

    // Update the booking status, set confirmationSentAt, and calendarEventId
    const updatedBooking = await prisma.booking.update({
      where: { id: bookingId },
      data: {
        status: "Confirmed",
        confirmationSentAt: now,
        calendarEventId: mockCalendarEventId,
      },
      include: {
        educator: true,
        emailLogs: {
          orderBy: { sentAt: "desc" },
        },
      },
    });

    // Create an EmailLog entry
    await prisma.emailLog.create({
      data: {
        bookingId: bookingId,
        type: "confirmation",
        sentAt: now,
        recipient: booking.contactEmail,
        subject: emailSubject,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Confirmation email sent and calendar event created (mock)",
      booking: updatedBooking,
      emailDetails: {
        recipient: booking.contactEmail,
        subject: emailSubject,
        template: template.templateName,
        calendarEventId: mockCalendarEventId,
      },
    });
  } catch (error) {
    console.error("Error sending confirmation:", error);
    return NextResponse.json(
      { error: "Failed to send confirmation" },
      { status: 500 }
    );
  }
}
