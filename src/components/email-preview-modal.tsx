"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { format } from "date-fns";
import { Loader2, Mail, Send } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

import type { EmailPreviewModalProps, EmailTemplate, BookingWithEducator } from "@/lib/types";

// Format session times from booking data into a readable string
function formatSessionTimes(booking: BookingWithEducator): string {
  const sessions: string[] = [];
  const sessionPairs = [
    { start: booking.session1Start, end: booking.session1End },
    { start: booking.session2Start, end: booking.session2End },
    { start: booking.session3Start, end: booking.session3End },
    { start: booking.session4Start, end: booking.session4End },
    { start: booking.session5Start, end: booking.session5End },
  ];

  for (let i = 0; i < sessionPairs.length; i++) {
    const { start, end } = sessionPairs[i];
    if (start && end) {
      sessions.push(`Session ${i + 1}: ${start} - ${end}`);
    }
  }

  return sessions.length > 0 ? sessions.join("\n") : "TBD";
}

// Format the confirmed date into a readable string
function formatConfirmedDate(dateStr: string | null): string {
  if (!dateStr) return "TBD";
  try {
    return format(new Date(dateStr), "EEEE, MMMM d, yyyy");
  } catch {
    return "TBD";
  }
}

// Replace all merge fields in a string with actual booking values
function replaceMergeFields(
  text: string,
  booking: BookingWithEducator
): string {
  const replacements: Record<string, string> = {
    "{{contactName}}": booking.contactName || "",
    "{{programDate}}": formatConfirmedDate(booking.confirmedDate),
    "{{schoolName}}": booking.schoolName || "",
    "{{programName}}": booking.programType || "",
    "{{programType}}": booking.programType || "",
    "{{educatorName}}": booking.educator?.name || "TBD",
    "{{orderNumber}}": booking.orderNumber || "TBD",
    "{{gradeLevel}}": booking.gradeLevel || "",
    "{{totalSessions}}": String(booking.totalSessions || 0),
    "{{totalStudents}}": String(booking.totalStudents || "TBD"),
    "{{totalAdults}}": String(booking.totalAdults || "TBD"),
    "{{schoolPhone}}": booking.schoolPhone || "",
    "{{schoolAddress}}": booking.schoolAddress || "",
    "{{city}}": booking.city || "",
    "{{zipCode}}": booking.zipCode || "",
    "{{district}}": booking.district || "",
    "{{contactCell}}": booking.contactCell || "",
    "{{contactEmail}}": booking.contactEmail || "",
    "{{specialRequests}}": booking.specialRequests || "None",
    "{{sessionDetails}}": formatSessionTimes(booking),
    "{{sessionTimes}}": formatSessionTimes(booking),
    "{{format}}": booking.format || "In-person",
  };

  let result = text;
  for (const [field, value] of Object.entries(replacements)) {
    result = result.replaceAll(field, value);
  }
  return result;
}

export function EmailPreviewModal({
  open,
  onOpenChange,
  booking,
  onSent,
}: EmailPreviewModalProps) {
  const [templates, setTemplates] = useState<EmailTemplate[]>([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const [editingSubject, setEditingSubject] = useState(false);
  const subjectInputRef = useRef<HTMLInputElement>(null);

  // Fetch all templates on mount
  useEffect(() => {
    if (!open) return;

    setLoading(true);
    fetch("/api/templates")
      .then((res) => res.json())
      .then((data: EmailTemplate[]) => {
        setTemplates(data);

        // Auto-select the template matching the booking's program type
        const matchingTemplate = data.find(
          (t) => t.programType === booking.programType && !t.isFollowUp
        );
        if (matchingTemplate) {
          setSelectedTemplateId(String(matchingTemplate.id));
          setSubject(replaceMergeFields(matchingTemplate.subject, booking));
          setBody(replaceMergeFields(matchingTemplate.body, booking));
        } else {
          // Fall back to the "Other" template
          const otherTemplate = data.find(
            (t) => t.programType === "Other" && !t.isFollowUp
          );
          if (otherTemplate) {
            setSelectedTemplateId(String(otherTemplate.id));
            setSubject(replaceMergeFields(otherTemplate.subject, booking));
            setBody(replaceMergeFields(otherTemplate.body, booking));
          }
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to fetch templates:", err);
        toast.error("Failed to load email templates");
        setLoading(false);
      });
  }, [open, booking]);

  // When template selection changes, apply the new template
  const handleTemplateChange = useCallback(
    (templateId: string) => {
      setSelectedTemplateId(templateId);
      const template = templates.find((t) => String(t.id) === templateId);
      if (template) {
        setSubject(replaceMergeFields(template.subject, booking));
        setBody(replaceMergeFields(template.body, booking));
      }
    },
    [templates, booking]
  );

  // Focus subject input when editing
  useEffect(() => {
    if (editingSubject && subjectInputRef.current) {
      subjectInputRef.current.focus();
    }
  }, [editingSubject]);

  // Send confirmation email
  const handleSend = async () => {
    setSending(true);
    try {
      const response = await fetch(
        `/api/bookings/${booking.id}/send-confirmation`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ subject, body }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to send confirmation");
      }

      toast.success(
        `Confirmation sent to ${booking.contactEmail}. Calendar invite created.`
      );
      onSent();
      onOpenChange(false);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to send confirmation"
      );
    } finally {
      setSending(false);
    }
  };

  const selectedTemplate = templates.find(
    (t) => String(t.id) === selectedTemplateId
  );

  // Check if this is a tour program type (needs waiver fields)
  const isTourProgram =
    booking.programType === "Tour of Marston Treatment Plant" ||
    booking.programType === "Tour of Recycling Plant at Denver Water";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="flex h-[90vh] max-w-4xl flex-col gap-0 overflow-hidden p-0"
        showCloseButton={false}
      >
        {/* Header */}
        <DialogHeader className="flex-none border-b px-6 py-4">
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <DialogTitle className="flex items-center gap-2 text-lg">
                <Mail className="size-5 text-gray-500" />
                Confirmation Email Preview
              </DialogTitle>
              <DialogDescription className="text-sm text-gray-500">
                Review and edit the email before sending to{" "}
                {booking.contactName}
              </DialogDescription>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => onOpenChange(false)}
                disabled={sending}
              >
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={handleSend}
                disabled={sending || loading}
              >
                {sending ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Send className="size-4" />
                    Send Confirmation
                  </>
                )}
              </Button>
            </div>
          </div>

          {/* Template selector */}
          <div className="mt-3 flex items-center gap-3">
            <Label className="text-sm font-medium text-gray-600">
              Template:
            </Label>
            <Select
              value={selectedTemplateId}
              onValueChange={handleTemplateChange}
            >
              <SelectTrigger className="w-[320px]">
                <SelectValue placeholder="Select template..." />
              </SelectTrigger>
              <SelectContent>
                {templates
                  .filter((t) => !t.isFollowUp)
                  .map((template) => (
                    <SelectItem key={template.id} value={String(template.id)}>
                      {template.templateName}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
            {selectedTemplate && (
              <span className="text-xs text-gray-400">
                Program: {selectedTemplate.programType}
              </span>
            )}
          </div>
        </DialogHeader>

        {loading ? (
          <div className="flex flex-1 items-center justify-center">
            <Loader2 className="size-8 animate-spin text-gray-400" />
          </div>
        ) : (
          <div className="flex flex-1 flex-col overflow-hidden">
            {/* Email metadata */}
            <div className="flex-none space-y-2 border-b bg-gray-50 px-6 py-4">
              <div className="flex items-center gap-2 text-sm">
                <span className="w-16 font-medium text-gray-500">To:</span>
                <span className="text-gray-900">{booking.contactEmail}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <span className="w-16 font-medium text-gray-500">From:</span>
                <span className="text-gray-900">
                  youth.ed@denverwater.org
                </span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <span className="w-16 font-medium text-gray-500">
                  Subject:
                </span>
                {editingSubject ? (
                  <Input
                    ref={subjectInputRef}
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    onBlur={() => setEditingSubject(false)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") setEditingSubject(false);
                    }}
                    className="h-7 flex-1 text-sm"
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => setEditingSubject(true)}
                    className="flex-1 cursor-text rounded px-1 py-0.5 text-left text-gray-900 hover:bg-gray-100"
                    title="Click to edit subject"
                  >
                    {subject || "(No subject)"}
                  </button>
                )}
              </div>
            </div>

            {/* Tour waiver notice */}
            {isTourProgram && (
              <div className="flex-none border-b bg-amber-50 px-6 py-3">
                <p className="text-sm font-medium text-amber-800">
                  Tour Program Notice
                </p>
                <p className="mt-1 text-xs text-amber-700">
                  This template includes waiver information. Please verify the
                  waiver form link and tracking spreadsheet link are correct in
                  the email body below before sending.
                </p>
              </div>
            )}

            {/* Email body editor */}
            <div className="flex-1 overflow-auto px-6 py-4">
              <Textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                className="min-h-[400px] w-full resize-none font-mono text-sm leading-relaxed"
                style={{ fieldSizing: "content" }}
              />
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
