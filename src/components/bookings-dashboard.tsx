"use client";

import { useState, useEffect, useCallback, useRef, type ReactNode } from "react";
import { formatDistanceToNow, format, isAfter, isBefore, addDays, startOfDay } from "date-fns";
import { Search, X, CalendarIcon, MoreHorizontal } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { EmailPreviewModal } from "@/components/email-preview-modal";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
// Dialog removed - using EmailPreviewModal instead
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Separator } from "@/components/ui/separator";

import type { Booking, Educator } from "@/lib/types";
import {
  STATUS_COLORS,
  ACTIVE_STATUSES,
  ARCHIVE_STATUSES,
  NEEDS_ATTENTION_STATUSES,
} from "@/lib/types";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function statusBadge(status: string) {
  const colors = STATUS_COLORS[status] ?? { bg: "bg-gray-100", text: "text-gray-800" };
  const isAbandoned = status === "Abandoned";
  return (
    <Badge
      variant="outline"
      className={`${colors.bg} ${colors.text} border-transparent text-xs font-medium ${isAbandoned ? "italic" : ""}`}
    >
      {status}
    </Badge>
  );
}

function formatRelativeDate(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = diffMs / (1000 * 60 * 60 * 24);
  if (diffDays < 14) {
    return formatDistanceToNow(date, { addSuffix: true });
  }
  return format(date, "MMM d, yyyy");
}

function formatProgramDate(dateStr: string | null): string {
  if (!dateStr) return "TBD";
  return format(new Date(dateStr), "MMM d, yyyy");
}

function formatProgramDateTime(dateStr: string | null): string {
  if (!dateStr) return "TBD";
  return format(new Date(dateStr), "MMM d, yyyy 'at' h:mm a");
}

/** Get unique program types from bookings */
function getUniquePrograms(bookings: Booking[]): string[] {
  const set = new Set(bookings.map((b) => b.programType));
  return Array.from(set).sort();
}

// ---------------------------------------------------------------------------
// Filter types
// ---------------------------------------------------------------------------

interface Filters {
  statuses: string[];
  educatorId: string;
  programType: string;
  dateFrom: Date | undefined;
  dateTo: Date | undefined;
  search: string;
}

const DEFAULT_FILTERS: Filters = {
  statuses: [],
  educatorId: "all",
  programType: "all",
  dateFrom: undefined,
  dateTo: undefined,
  search: "",
};

type ViewTab = "attention" | "active" | "archive";

// ---------------------------------------------------------------------------
// Main Component
// ---------------------------------------------------------------------------

export default function BookingsDashboard() {
  // Data
  const [allBookings, setAllBookings] = useState<Booking[]>([]);
  const [educators, setEducators] = useState<Educator[]>([]);
  const [loading, setLoading] = useState(true);

  // UI state
  const [selectedBookingId, setSelectedBookingId] = useState<number | null>(null);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<ViewTab>("attention");
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);

  // Debounced save timer
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ------- Fetch data -------

  const fetchBookings = useCallback(async () => {
    try {
      const res = await fetch("/api/bookings");
      if (!res.ok) throw new Error("Failed to fetch bookings");
      const data: Booking[] = await res.json();
      setAllBookings(data);
    } catch {
      toast.error("Failed to load bookings");
    }
  }, []);

  const fetchEducators = useCallback(async () => {
    try {
      const res = await fetch("/api/educators");
      if (!res.ok) throw new Error("Failed to fetch educators");
      const data: Educator[] = await res.json();
      setEducators(data);
    } catch {
      toast.error("Failed to load educators");
    }
  }, []);

  const fetchSingleBooking = useCallback(async (id: number) => {
    try {
      const res = await fetch(`/api/bookings/${id}`);
      if (!res.ok) throw new Error("Failed to fetch booking");
      const data: Booking = await res.json();
      setSelectedBooking(data);
      // Also update it in the list
      setAllBookings((prev) => prev.map((b) => (b.id === data.id ? data : b)));
    } catch {
      toast.error("Failed to load booking details");
    }
  }, []);

  useEffect(() => {
    Promise.all([fetchBookings(), fetchEducators()]).finally(() => setLoading(false));
  }, [fetchBookings, fetchEducators]);

  // ------- Patch a booking -------

  const patchBooking = useCallback(
    async (id: number, data: Record<string, unknown>) => {
      try {
        const res = await fetch(`/api/bookings/${id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });
        if (!res.ok) throw new Error("Failed to update booking");
        const updated: Booking = await res.json();
        setAllBookings((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
        if (selectedBooking?.id === updated.id) {
          setSelectedBooking(updated);
        }
        return updated;
      } catch {
        toast.error("Failed to update booking");
        return null;
      }
    },
    [selectedBooking?.id]
  );

  // ------- Computed: filter + tab -------

  const now = new Date();
  const twoWeeksFromNow = addDays(now, 14);
  const oneWeekFromNow = addDays(now, 7);

  const bookingsForTab = allBookings.filter((b) => {
    if (activeTab === "attention") {
      if (!NEEDS_ATTENTION_STATUSES.includes(b.status)) return false;
      // If "Confirmed", only show if date is in next 2 weeks or no date
      if (b.status === "Confirmed") {
        if (!b.confirmedDate) return true;
        const cd = new Date(b.confirmedDate);
        return isBefore(cd, twoWeeksFromNow) && isAfter(cd, startOfDay(now));
      }
      return true;
    }
    if (activeTab === "active") {
      return ACTIVE_STATUSES.includes(b.status);
    }
    // archive
    return ARCHIVE_STATUSES.includes(b.status);
  });

  const filteredBookings = bookingsForTab.filter((b) => {
    // Status filter
    if (filters.statuses.length > 0 && !filters.statuses.includes(b.status)) return false;
    // Educator filter
    if (filters.educatorId !== "all") {
      if (filters.educatorId === "unassigned") {
        if (b.educatorId !== null) return false;
      } else {
        if (String(b.educatorId) !== filters.educatorId) return false;
      }
    }
    // Program filter
    if (filters.programType !== "all" && b.programType !== filters.programType) return false;
    // Date range (confirmed date)
    if (filters.dateFrom && b.confirmedDate) {
      if (isBefore(new Date(b.confirmedDate), startOfDay(filters.dateFrom))) return false;
    }
    if (filters.dateTo && b.confirmedDate) {
      if (isAfter(new Date(b.confirmedDate), addDays(startOfDay(filters.dateTo), 1))) return false;
    }
    // Search
    if (filters.search) {
      const q = filters.search.toLowerCase();
      const haystack = [b.schoolName, b.contactName, b.orderNumber, b.contactEmail]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });

  // ------- Tab counts -------

  const attentionCount = allBookings.filter((b) => {
    if (!NEEDS_ATTENTION_STATUSES.includes(b.status)) return false;
    if (b.status === "Confirmed") {
      if (!b.confirmedDate) return true;
      const cd = new Date(b.confirmedDate);
      return isBefore(cd, twoWeeksFromNow) && isAfter(cd, startOfDay(now));
    }
    return true;
  }).length;

  const activeCount = allBookings.filter((b) => ACTIVE_STATUSES.includes(b.status)).length;
  const archiveCount = allBookings.filter((b) => ARCHIVE_STATUSES.includes(b.status)).length;

  // Follow-up info line
  const followUpCount = allBookings.filter((b) => {
    if (b.status !== "Confirmed" || !b.confirmedDate) return false;
    const cd = new Date(b.confirmedDate);
    return isBefore(cd, oneWeekFromNow) && isAfter(cd, startOfDay(now));
  }).length;

  // ------- Available statuses for current tab -------

  const availableStatuses = (() => {
    if (activeTab === "attention") return NEEDS_ATTENTION_STATUSES;
    if (activeTab === "active") return ACTIVE_STATUSES;
    return ARCHIVE_STATUSES;
  })();

  // ------- Row click -------

  function handleRowClick(booking: Booking) {
    setSelectedBookingId(booking.id);
    setSelectedBooking(booking);
    setSheetOpen(true);
    // Fetch fresh detail data
    fetchSingleBooking(booking.id);
  }

  // ------- Status change actions -------

  async function handleStatusChange(newStatus: string) {
    if (!selectedBooking) return;
    const updated = await patchBooking(selectedBooking.id, { status: newStatus });
    if (updated) {
      toast.success(`Status changed to "${newStatus}"`);
    }
  }

  // ------- Educator assignment -------

  async function handleEducatorChange(value: string) {
    if (!selectedBooking) return;
    const educatorId = value === "none" ? null : parseInt(value, 10);
    const updated = await patchBooking(selectedBooking.id, { educatorId });
    if (updated) {
      toast.success(educatorId ? "Educator assigned" : "Educator removed");
    }
  }

  // ------- Confirmed date change -------

  async function handleConfirmedDateChange(date: Date | undefined) {
    if (!selectedBooking) return;
    const updated = await patchBooking(selectedBooking.id, {
      confirmedDate: date ? date.toISOString() : null,
    });
    if (updated) {
      toast.success(date ? "Confirmed date updated" : "Confirmed date cleared");
    }
  }

  // ------- Debounced text field save -------

  function handleTextFieldBlur(field: "adminNotes" | "bookingIssue", value: string) {
    if (!selectedBooking) return;
    if (selectedBooking[field] === value) return; // No change
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(async () => {
      await patchBooking(selectedBooking.id, { [field]: value || null });
      toast.success(`${field === "adminNotes" ? "Admin notes" : "Booking issue"} saved`);
    }, 300);
  }

  // ------- Build activity log -------

  function buildActivityLog(booking: Booking) {
    const events: { timestamp: string; description: string }[] = [];

    events.push({
      timestamp: booking.createdAt,
      description: "Form submitted",
    });

    if (booking.confirmationSentAt) {
      events.push({
        timestamp: booking.confirmationSentAt,
        description: `Confirmation email sent to ${booking.contactEmail}`,
      });
    }

    if (booking.calendarEventId && booking.educator) {
      events.push({
        timestamp: booking.confirmationSentAt || booking.updatedAt,
        description: `Calendar invite created for ${booking.educator.name}`,
      });
    }

    if (booking.followUpSentAt) {
      events.push({
        timestamp: booking.followUpSentAt,
        description: `Follow-up email sent to ${booking.contactEmail}`,
      });
    }

    // Add email log entries not already covered
    for (const log of booking.emailLogs || []) {
      const alreadyCovered =
        (log.type === "confirmation" && booking.confirmationSentAt) ||
        (log.type === "follow_up" && booking.followUpSentAt);
      if (!alreadyCovered) {
        events.push({
          timestamp: log.sentAt,
          description: `${log.type} email sent to ${log.recipient}: "${log.subject}"`,
        });
      }
    }

    // Sort chronologically (oldest first)
    events.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
    return events;
  }

  // ------- Status-based action buttons -------

  function renderActionButtons(booking: Booking) {
    const status = booking.status;

    const terminalStatuses = ["Internal", "Outside Area", "Abandoned", "Completed"];
    // Internal check: if isInternal and Confirmed, it's not a terminal
    // Actually the spec says Internal/Outside Area/Abandoned/Completed: no actions
    // But "Internal" is not actually a status in the seed data - it's "Confirmed" with isInternal
    // Let me handle that: if the booking is internal AND confirmed, still allow actions
    if (terminalStatuses.includes(status)) {
      return null;
    }

    const primaryAction = (() => {
      switch (status) {
        case "New":
        case "Pending":
          return (
            <Button
              size="sm"
              onClick={() => setConfirmDialogOpen(true)}
            >
              Confirm Booking
            </Button>
          );
        case "Cancelled":
          return (
            <Button
              size="sm"
              onClick={() => handleStatusChange("New")}
            >
              Rebook as New
            </Button>
          );
        default:
          return null;
      }
    })();

    const secondaryActions = (() => {
      switch (status) {
        case "New":
          return [
            { label: "Mark Pending", action: () => handleStatusChange("Pending") },
            { label: "Mark Outside Area", action: () => handleStatusChange("Outside Area") },
            { label: "Mark Internal", action: () => handleStatusChange("Internal") },
            { label: "Mark Abandoned", action: () => handleStatusChange("Abandoned") },
          ];
        case "Pending":
          return [
            { label: "Mark Cancelled", action: () => handleStatusChange("Cancelled") },
            { label: "Mark Abandoned", action: () => handleStatusChange("Abandoned") },
          ];
        case "Confirmed":
          return [
            { label: "Mark Cancelled", action: () => handleStatusChange("Cancelled") },
            { label: "Move to Pending", action: () => handleStatusChange("Pending") },
          ];
        case "Follow-Up Sent":
          return [
            { label: "Mark Cancelled", action: () => handleStatusChange("Cancelled") },
          ];
        default:
          return [];
      }
    })();

    return (
      <div className="flex items-center gap-2">
        {primaryAction}
        {secondaryActions.length > 0 && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              {secondaryActions.map((action, i) => (
                <DropdownMenuItem key={i} onClick={action.action}>
                  {action.label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
    );
  }

  // ------- Session times helper -------

  function renderSessionTimes(booking: Booking) {
    const sessions: { start: string; end: string }[] = [];
    const sessionFields = [
      { s: booking.session1Start, e: booking.session1End },
      { s: booking.session2Start, e: booking.session2End },
      { s: booking.session3Start, e: booking.session3End },
      { s: booking.session4Start, e: booking.session4End },
      { s: booking.session5Start, e: booking.session5End },
    ];
    for (const sf of sessionFields) {
      if (sf.s && sf.e) sessions.push({ start: sf.s, end: sf.e });
    }
    if (sessions.length === 0) return <span className="text-gray-400">--</span>;
    return (
      <div className="space-y-1">
        {sessions.map((s, i) => (
          <div key={i} className="text-sm text-gray-700">
            Session {i + 1}: {s.start} - {s.end}
          </div>
        ))}
      </div>
    );
  }

  // ------- Filter controls -------

  const hasActiveFilters =
    filters.statuses.length > 0 ||
    filters.educatorId !== "all" ||
    filters.programType !== "all" ||
    filters.dateFrom !== undefined ||
    filters.dateTo !== undefined ||
    filters.search !== "";

  function resetFilters() {
    setFilters(DEFAULT_FILTERS);
  }

  // ------- Render -------

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-gray-500">Loading bookings...</div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Dashboard Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Bookings</h1>
        {followUpCount > 0 && (
          <p className="mt-1 text-sm text-gray-500">
            {followUpCount} follow-up email{followUpCount !== 1 ? "s" : ""} scheduled this week
          </p>
        )}
      </div>

      {/* Saved View Tabs */}
      <div className="flex items-center gap-1 border-b border-gray-200">
        <TabButton
          active={activeTab === "attention"}
          onClick={() => { setActiveTab("attention"); setFilters(DEFAULT_FILTERS); }}
          label="Needs Attention"
          count={attentionCount}
        />
        <TabButton
          active={activeTab === "active"}
          onClick={() => { setActiveTab("active"); setFilters(DEFAULT_FILTERS); }}
          label="All Active"
          count={activeCount}
        />
        <TabButton
          active={activeTab === "archive"}
          onClick={() => { setActiveTab("archive"); setFilters(DEFAULT_FILTERS); }}
          label="Archive"
          count={archiveCount}
        />
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Status filter */}
        <Select
          value={filters.statuses.length === 1 ? filters.statuses[0] : "all_statuses"}
          onValueChange={(v) =>
            setFilters((f) => ({
              ...f,
              statuses: v === "all_statuses" ? [] : [v],
            }))
          }
        >
          <SelectTrigger className="w-[160px]">
            <SelectValue placeholder="All statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all_statuses">All statuses</SelectItem>
            {availableStatuses.map((s) => (
              <SelectItem key={s} value={s}>
                {s}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Educator filter */}
        <Select
          value={filters.educatorId}
          onValueChange={(v) => setFilters((f) => ({ ...f, educatorId: v }))}
        >
          <SelectTrigger className="w-[170px]">
            <SelectValue placeholder="All educators" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All educators</SelectItem>
            <SelectItem value="unassigned">Unassigned</SelectItem>
            {educators.map((e) => (
              <SelectItem key={e.id} value={String(e.id)}>
                {e.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Program filter */}
        <Select
          value={filters.programType}
          onValueChange={(v) => setFilters((f) => ({ ...f, programType: v }))}
        >
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="All programs" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All programs</SelectItem>
            {getUniquePrograms(allBookings).map((p) => (
              <SelectItem key={p} value={p}>
                {p}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Date range: From */}
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" size="sm" className="w-[140px] justify-start text-left font-normal">
              <CalendarIcon className="mr-2 h-4 w-4" />
              {filters.dateFrom ? format(filters.dateFrom, "MMM d, yyyy") : "From date"}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              selected={filters.dateFrom}
              onSelect={(d) => setFilters((f) => ({ ...f, dateFrom: d ?? undefined }))}
            />
          </PopoverContent>
        </Popover>

        {/* Date range: To */}
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" size="sm" className="w-[140px] justify-start text-left font-normal">
              <CalendarIcon className="mr-2 h-4 w-4" />
              {filters.dateTo ? format(filters.dateTo, "MMM d, yyyy") : "To date"}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              selected={filters.dateTo}
              onSelect={(d) => setFilters((f) => ({ ...f, dateTo: d ?? undefined }))}
            />
          </PopoverContent>
        </Popover>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <Input
            placeholder="Search school, contact, order..."
            className="w-[250px] pl-9"
            value={filters.search}
            onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
          />
          {filters.search && (
            <button
              className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              onClick={() => setFilters((f) => ({ ...f, search: "" }))}
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Reset */}
        {hasActiveFilters && (
          <button
            className="text-sm text-blue-600 hover:text-blue-800 hover:underline"
            onClick={resetFilters}
          >
            Reset Filters
          </button>
        )}
      </div>

      {/* Bookings Table */}
      <div className="rounded-md border border-gray-200">
        <Table>
          <TableHeader>
            <TableRow className="bg-gray-50">
              <TableHead className="w-[120px]">Status</TableHead>
              <TableHead className="w-[100px]">Order #</TableHead>
              <TableHead>School Name</TableHead>
              <TableHead>Program</TableHead>
              <TableHead className="w-[120px]">Program Date</TableHead>
              <TableHead className="w-[140px]">Educator</TableHead>
              <TableHead>Contact</TableHead>
              <TableHead className="w-[130px]">Submitted</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredBookings.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="h-32 text-center text-gray-500">
                  No bookings found.
                </TableCell>
              </TableRow>
            ) : (
              filteredBookings.map((booking, idx) => {
                const isSelected = selectedBookingId === booking.id;
                const isNew = booking.status === "New";
                const isEven = idx % 2 === 0;
                return (
                  <TableRow
                    key={booking.id}
                    className={`cursor-pointer transition-colors ${
                      isSelected
                        ? "bg-blue-50"
                        : isEven
                          ? "bg-white"
                          : "bg-gray-50/50"
                    } hover:bg-blue-50/60 ${isNew ? "border-l-[3px] border-l-blue-500" : ""}`}
                    onClick={() => handleRowClick(booking)}
                  >
                    <TableCell>{statusBadge(booking.status)}</TableCell>
                    <TableCell className="font-mono text-xs text-gray-500">
                      {booking.orderNumber || "--"}
                    </TableCell>
                    <TableCell className="font-medium text-gray-900">
                      {booking.schoolName}
                    </TableCell>
                    <TableCell className="text-gray-700">{booking.programType}</TableCell>
                    <TableCell className="text-gray-700">
                      {formatProgramDate(booking.confirmedDate)}
                    </TableCell>
                    <TableCell className="text-gray-700">
                      {booking.educator?.name || ""}
                    </TableCell>
                    <TableCell className="text-gray-700">{booking.contactName}</TableCell>
                    <TableCell className="text-gray-500 text-sm">
                      {formatRelativeDate(booking.createdAt)}
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* Booking count */}
      <div className="text-sm text-gray-500">
        Showing {filteredBookings.length} of {bookingsForTab.length} bookings
      </div>

      {/* Detail Panel (Sheet) */}
      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent
          side="right"
          className="w-[55vw] min-w-[600px] max-w-[900px] overflow-y-auto sm:max-w-none"
        >
          {selectedBooking ? (
            <BookingDetailPanel
              booking={selectedBooking}
              educators={educators}
              onStatusChange={handleStatusChange}
              onEducatorChange={handleEducatorChange}
              onConfirmedDateChange={handleConfirmedDateChange}
              onTextFieldBlur={handleTextFieldBlur}
              onConfirmBooking={() => setConfirmDialogOpen(true)}
              renderActionButtons={renderActionButtons}
              renderSessionTimes={renderSessionTimes}
              buildActivityLog={buildActivityLog}
            />
          ) : (
            <div className="flex h-full items-center justify-center text-gray-400">
              Select a booking to view details
            </div>
          )}
        </SheetContent>
      </Sheet>

      {/* Email Preview Modal */}
      {selectedBooking && (
        <EmailPreviewModal
          open={confirmDialogOpen}
          onOpenChange={setConfirmDialogOpen}
          booking={selectedBooking as import("@/lib/types").BookingWithEducator}
          onSent={() => {
            setConfirmDialogOpen(false);
            fetchBookings();
            fetchSingleBooking(selectedBooking.id);
          }}
        />
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Tab Button
// ---------------------------------------------------------------------------

function TabButton({
  active,
  onClick,
  label,
  count,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  count: number;
}) {
  return (
    <button
      className={`relative inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium transition-colors ${
        active
          ? "text-gray-900 after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-gray-900"
          : "text-gray-500 hover:text-gray-700"
      }`}
      onClick={onClick}
    >
      {label}
      <span
        className={`inline-flex items-center justify-center rounded-full px-2 py-0.5 text-xs font-medium ${
          active ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-600"
        }`}
      >
        {count}
      </span>
    </button>
  );
}

// ---------------------------------------------------------------------------
// Booking Detail Panel
// ---------------------------------------------------------------------------

function BookingDetailPanel({
  booking,
  educators,
  onEducatorChange,
  onConfirmedDateChange,
  onTextFieldBlur,
  renderActionButtons,
  renderSessionTimes,
  buildActivityLog,
}: {
  booking: Booking;
  educators: Educator[];
  onStatusChange: (status: string) => void;
  onEducatorChange: (value: string) => void;
  onConfirmedDateChange: (date: Date | undefined) => void;
  onTextFieldBlur: (field: "adminNotes" | "bookingIssue", value: string) => void;
  onConfirmBooking: () => void;
  renderActionButtons: (booking: Booking) => ReactNode;
  renderSessionTimes: (booking: Booking) => ReactNode;
  buildActivityLog: (booking: Booking) => { timestamp: string; description: string }[];
}) {
  const [adminNotes, setAdminNotes] = useState(booking.adminNotes || "");
  const [bookingIssue, setBookingIssue] = useState(booking.bookingIssue || "");
  const [datePickerOpen, setDatePickerOpen] = useState(false);

  // Update local state when booking changes
  useEffect(() => {
    setAdminNotes(booking.adminNotes || "");
    setBookingIssue(booking.bookingIssue || "");
  }, [booking.id, booking.adminNotes, booking.bookingIssue]);

  const activityLog = buildActivityLog(booking);

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <SheetHeader className="pb-0">
        <div className="flex items-start justify-between pr-8">
          <div className="space-y-1">
            <SheetTitle className="text-xl font-bold text-gray-900">
              {booking.schoolName}
            </SheetTitle>
            <SheetDescription className="flex items-center gap-2">
              {statusBadge(booking.status)}
              {booking.isInternal && statusBadge("Internal")}
              {booking.orderNumber && (
                <span className="text-xs font-mono text-gray-400">{booking.orderNumber}</span>
              )}
            </SheetDescription>
          </div>
        </div>
      </SheetHeader>

      {/* Action Bar */}
      <div className="px-4">{renderActionButtons(booking)}</div>

      <Separator />

      {/* Booking Details */}
      <div className="space-y-6 px-4">
        {/* Program Information */}
        <DetailSection title="Program Information">
          <DetailRow label="Type" value={booking.programType} />
          <DetailRow label="Format" value={booking.format} />
          <DetailRow label="Grade Level" value={booking.gradeLevel} />
          <DetailRow label="Total Sessions" value={String(booking.totalSessions)} />
          <div className="grid grid-cols-[140px_1fr] gap-1">
            <span className="text-sm font-medium text-gray-500">Session Times</span>
            <div>{renderSessionTimes(booking)}</div>
          </div>
          <DetailRow
            label="Students"
            value={booking.totalStudents != null ? String(booking.totalStudents) : "--"}
          />
          <DetailRow
            label="Adults"
            value={booking.totalAdults != null ? String(booking.totalAdults) : "--"}
          />
          {booking.specialRequests && (
            <DetailRow label="Special Requests" value={booking.specialRequests} />
          )}
        </DetailSection>

        {/* Scheduling */}
        <DetailSection title="Scheduling">
          <DetailRow
            label="Preferred Date 1"
            value={formatProgramDateTime(booking.programDateOption1)}
          />
          {booking.programDateOption2 && (
            <DetailRow
              label="Preferred Date 2"
              value={formatProgramDateTime(booking.programDateOption2)}
            />
          )}
          {/* Editable Confirmed Date */}
          <div className="grid grid-cols-[140px_1fr] gap-1 items-center">
            <span className="text-sm font-medium text-gray-500">Confirmed Date</span>
            <Popover open={datePickerOpen} onOpenChange={setDatePickerOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-[200px] justify-start text-left font-normal"
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {booking.confirmedDate
                    ? format(new Date(booking.confirmedDate), "MMM d, yyyy")
                    : "Set confirmed date"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={booking.confirmedDate ? new Date(booking.confirmedDate) : undefined}
                  onSelect={(d) => {
                    onConfirmedDateChange(d ?? undefined);
                    setDatePickerOpen(false);
                  }}
                />
              </PopoverContent>
            </Popover>
          </div>
          {/* Editable Educator */}
          <div className="grid grid-cols-[140px_1fr] gap-1 items-center">
            <span className="text-sm font-medium text-gray-500">Educator</span>
            <Select
              value={booking.educatorId ? String(booking.educatorId) : "none"}
              onValueChange={onEducatorChange}
            >
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Assign educator" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Unassigned</SelectItem>
                {educators.map((e) => (
                  <SelectItem key={e.id} value={String(e.id)}>
                    {e.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </DetailSection>

        {/* School Information */}
        <DetailSection title="School Information">
          <DetailRow label="Name" value={booking.schoolName} />
          <DetailRow label="Phone" value={booking.schoolPhone || "--"} />
          <DetailRow label="Address" value={booking.schoolAddress || "--"} />
          <DetailRow label="City" value={booking.city || "--"} />
          <DetailRow label="Zip Code" value={booking.zipCode || "--"} />
          <DetailRow label="District" value={booking.district || "--"} />
        </DetailSection>

        {/* Contact Information */}
        <DetailSection title="Contact Information">
          <DetailRow label="Name" value={booking.contactName} />
          <DetailRow label="Cell" value={booking.contactCell || "--"} />
          <DetailRow label="Email" value={booking.contactEmail} />
        </DetailSection>

        {/* Internal */}
        <DetailSection title="Internal">
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">Admin Notes</label>
              <Textarea
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                onBlur={(e) => onTextFieldBlur("adminNotes", e.target.value)}
                placeholder="Internal notes..."
                className="min-h-[80px]"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">Booking Issue</label>
              <Textarea
                value={bookingIssue}
                onChange={(e) => setBookingIssue(e.target.value)}
                onBlur={(e) => onTextFieldBlur("bookingIssue", e.target.value)}
                placeholder="Note any issues..."
                className="min-h-[80px]"
              />
            </div>
            <DetailRow
              label="Submitted"
              value={format(new Date(booking.createdAt), "MMM d, yyyy 'at' h:mm a")}
            />
          </div>
        </DetailSection>

        {/* Activity Log */}
        <DetailSection title="Activity Log">
          {activityLog.length === 0 ? (
            <p className="text-sm text-gray-400">No activity recorded.</p>
          ) : (
            <div className="space-y-3">
              {activityLog.map((event, i) => (
                <div key={i} className="flex gap-3 text-sm">
                  <div className="relative">
                    <div className="mt-1.5 h-2 w-2 rounded-full bg-gray-300" />
                    {i < activityLog.length - 1 && (
                      <div className="absolute left-[3px] top-4 h-full w-px bg-gray-200" />
                    )}
                  </div>
                  <div className="pb-3">
                    <p className="text-gray-700">{event.description}</p>
                    <p className="text-xs text-gray-400">
                      {format(new Date(event.timestamp), "MMM d, yyyy 'at' h:mm a")}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </DetailSection>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Detail Section / Row
// ---------------------------------------------------------------------------

function DetailSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wide mb-3">{title}</h3>
      <div className="space-y-2">{children}</div>
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid grid-cols-[140px_1fr] gap-1">
      <span className="text-sm font-medium text-gray-500">{label}</span>
      <span className="text-sm text-gray-900">{value}</span>
    </div>
  );
}
