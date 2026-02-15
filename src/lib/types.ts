export interface Educator {
  id: number;
  name: string;
  email: string;
  _count?: {
    bookings: number;
  };
}

export interface EducatorWithCount {
  id: number;
  name: string;
  email: string;
  _count: {
    bookings: number;
  };
}

export interface EmailTemplate {
  id: number;
  programType: string;
  templateName: string;
  subject: string;
  body: string;
  isFollowUp: boolean;
  updatedAt: string;
}

export interface EmailLog {
  id: number;
  bookingId: number;
  type: string;
  sentAt: string;
  recipient: string;
  subject: string;
}

export interface Booking {
  id: number;
  googleSheetRow: number | null;
  status: string;
  programType: string;
  isInternal: boolean;
  format: string;
  gradeLevel: string;
  programDateOption1: string | null;
  programDateOption2: string | null;
  confirmedDate: string | null;
  orderNumber: string | null;
  educatorId: number | null;
  educator: Educator | null;
  schoolName: string;
  schoolPhone: string | null;
  schoolAddress: string | null;
  city: string | null;
  zipCode: string | null;
  district: string | null;
  contactName: string;
  contactCell: string | null;
  contactEmail: string;
  totalSessions: number;
  session1Start: string | null;
  session1End: string | null;
  session2Start: string | null;
  session2End: string | null;
  session3Start: string | null;
  session3End: string | null;
  session4Start: string | null;
  session4End: string | null;
  session5Start: string | null;
  session5End: string | null;
  totalStudents: number | null;
  totalAdults: number | null;
  specialRequests: string | null;
  adminNotes: string | null;
  bookingIssue: string | null;
  confirmationSentAt: string | null;
  followUpSentAt: string | null;
  calendarEventId: string | null;
  createdAt: string;
  updatedAt: string;
  emailLogs: EmailLog[];
}

export type BookingStatus =
  | "New"
  | "Pending"
  | "Confirmed"
  | "Follow-Up Sent"
  | "Completed"
  | "Cancelled"
  | "Abandoned"
  | "Outside Area"
  | "Internal";

export const STATUS_COLORS: Record<string, { bg: string; text: string; border?: string }> = {
  New: { bg: "bg-blue-100", text: "text-blue-800" },
  Pending: { bg: "bg-yellow-100", text: "text-yellow-800" },
  Confirmed: { bg: "bg-green-100", text: "text-green-800" },
  "Follow-Up Sent": { bg: "bg-emerald-100", text: "text-emerald-800" },
  Completed: { bg: "bg-gray-100", text: "text-gray-600" },
  Cancelled: { bg: "bg-red-100", text: "text-red-800" },
  Abandoned: { bg: "bg-gray-100", text: "text-gray-500" },
  "Outside Area": { bg: "bg-orange-100", text: "text-orange-800" },
  Internal: { bg: "bg-purple-100", text: "text-purple-800" },
};

export const ACTIVE_STATUSES = ["New", "Pending", "Confirmed", "Follow-Up Sent"];
export const ARCHIVE_STATUSES = ["Completed", "Abandoned", "Cancelled", "Outside Area"];
export const NEEDS_ATTENTION_STATUSES = ["New", "Pending", "Confirmed"];

// Booking with the educator relation included (as returned by API with include: { educator: true })
export type BookingWithEducator = Booking & {
  educator: Educator | null;
};

// Props for the Email Preview Modal component
export interface EmailPreviewModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  booking: BookingWithEducator;
  onSent: () => void;
}

// All available merge fields for email templates
export const MERGE_FIELDS = [
  "contactName",
  "programDate",
  "schoolName",
  "programName",
  "educatorName",
  "orderNumber",
  "gradeLevel",
  "totalSessions",
  "totalStudents",
  "totalAdults",
  "schoolPhone",
  "schoolAddress",
  "city",
  "zipCode",
  "district",
  "contactCell",
  "contactEmail",
  "specialRequests",
  "sessionDetails",
  "format",
] as const;

export type MergeField = (typeof MERGE_FIELDS)[number];
