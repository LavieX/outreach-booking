"use client";

import { useState } from "react";
import { format } from "date-fns";
import { CalendarIcon, CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";

const PROGRAM_TYPES = [
  "Get Out the Yuck",
  "Platte River Express",
  "Making Water Clean",
  "Tour of Marston Treatment Plant (Grades 9-12 only)",
  "Tour of Recycling Plant at Denver Water (Grades 9-12 only)",
  "Make a Water Filter",
  "Build-a-Watershed",
  "Water Taste Test",
  "Cloud in a Bottle",
  "Bug Safari",
  "Other",
];

const GRADE_LEVELS = [
  "Kindergarten",
  "1st Grade",
  "2nd Grade",
  "3rd Grade",
  "4th Grade",
  "5th Grade",
  "6th Grade",
  "7th Grade",
  "8th Grade",
  "9th Grade",
  "10th Grade",
  "11th Grade",
  "12th Grade",
];

const FORMAT_OPTIONS = [
  "In-person at your school",
  "Virtual",
  "Tour",
];

const DISTRICTS = [
  "Adams 12",
  "Adams 14",
  "Aurora (APS)",
  "Boulder Valley (BVSD)",
  "Cherry Creek",
  "Denver (DPS)",
  "Douglas County",
  "Englewood",
  "Jefferson County (JeffCo)",
  "Littleton (LPS)",
  "Mapleton",
  "Sheridan",
  "Westminster",
  "Other",
];

interface FormData {
  programType: string;
  gradeLevel: string;
  format: string;
  programDateOption1: Date | undefined;
  programDateOption2: Date | undefined;
  totalSessions: number;
  sessionTimes: { start: string; end: string }[];
  schoolName: string;
  schoolPhone: string;
  schoolAddress: string;
  city: string;
  zipCode: string;
  district: string;
  contactName: string;
  contactCell: string;
  contactEmail: string;
  totalStudents: string;
  totalAdults: string;
  specialRequests: string;
}

const initialFormData: FormData = {
  programType: "",
  gradeLevel: "",
  format: "",
  programDateOption1: undefined,
  programDateOption2: undefined,
  totalSessions: 1,
  sessionTimes: [
    { start: "", end: "" },
    { start: "", end: "" },
    { start: "", end: "" },
    { start: "", end: "" },
    { start: "", end: "" },
  ],
  schoolName: "",
  schoolPhone: "",
  schoolAddress: "",
  city: "",
  zipCode: "",
  district: "",
  contactName: "",
  contactCell: "",
  contactEmail: "",
  totalStudents: "",
  totalAdults: "",
  specialRequests: "",
};

export default function BookingRequestPage() {
  const [formData, setFormData] = useState<FormData>(initialFormData);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<
    Record<string, string>
  >({});
  const [date1Open, setDate1Open] = useState(false);
  const [date2Open, setDate2Open] = useState(false);

  function updateField<K extends keyof FormData>(key: K, value: FormData[K]) {
    setFormData((prev) => ({ ...prev, [key]: value }));
    // Clear validation error for the field when user changes it
    if (validationErrors[key]) {
      setValidationErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  }

  function updateSessionTime(
    index: number,
    field: "start" | "end",
    value: string
  ) {
    setFormData((prev) => {
      const newTimes = [...prev.sessionTimes];
      newTimes[index] = { ...newTimes[index], [field]: value };
      return { ...prev, sessionTimes: newTimes };
    });
  }

  function validate(): boolean {
    const errors: Record<string, string> = {};

    if (!formData.programType) {
      errors.programType = "Please select a program type";
    }
    if (!formData.gradeLevel) {
      errors.gradeLevel = "Please select a grade level";
    }
    if (!formData.format) {
      errors.format = "Please select a format preference";
    }
    if (!formData.schoolName.trim()) {
      errors.schoolName = "School name is required";
    }
    if (!formData.contactName.trim()) {
      errors.contactName = "Contact name is required";
    }
    if (!formData.contactEmail.trim()) {
      errors.contactEmail = "Contact email is required";
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.contactEmail.trim())
    ) {
      errors.contactEmail = "Please enter a valid email address";
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  }

  // Map the display program type to the DB value
  function mapProgramType(displayValue: string): string {
    if (displayValue.startsWith("Tour of Marston")) {
      return "Tour of Marston Treatment Plant";
    }
    if (displayValue.startsWith("Tour of Recycling")) {
      return "Tour of Recycling Plant at Denver Water";
    }
    return displayValue;
  }

  // Map the display format to the DB value
  function mapFormat(displayValue: string): string {
    if (displayValue === "In-person at your school") return "In-person";
    return displayValue;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMessage(null);

    if (!validate()) {
      // Scroll to first error
      const firstErrorField = document.querySelector("[aria-invalid=true]");
      if (firstErrorField) {
        firstErrorField.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      return;
    }

    setIsSubmitting(true);

    try {
      const payload: Record<string, unknown> = {
        programType: mapProgramType(formData.programType),
        gradeLevel: formData.gradeLevel,
        format: mapFormat(formData.format),
        schoolName: formData.schoolName.trim(),
        schoolPhone: formData.schoolPhone.trim() || null,
        schoolAddress: formData.schoolAddress.trim() || null,
        city: formData.city.trim() || null,
        zipCode: formData.zipCode.trim() || null,
        district: formData.district || null,
        contactName: formData.contactName.trim(),
        contactCell: formData.contactCell.trim() || null,
        contactEmail: formData.contactEmail.trim(),
        totalSessions: formData.totalSessions,
        totalStudents: formData.totalStudents
          ? parseInt(formData.totalStudents, 10)
          : null,
        totalAdults: formData.totalAdults
          ? parseInt(formData.totalAdults, 10)
          : null,
        specialRequests: formData.specialRequests.trim() || null,
      };

      if (formData.programDateOption1) {
        payload.programDateOption1 = formData.programDateOption1.toISOString();
      }
      if (formData.programDateOption2) {
        payload.programDateOption2 = formData.programDateOption2.toISOString();
      }

      // Map session times
      for (let i = 0; i < formData.totalSessions; i++) {
        const session = formData.sessionTimes[i];
        if (session.start) {
          payload[`session${i + 1}Start`] = session.start;
        }
        if (session.end) {
          payload[`session${i + 1}End`] = session.end;
        }
      }

      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to submit booking request");
      }

      setIsSubmitted(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "An unexpected error occurred. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleSubmitAnother() {
    setFormData(initialFormData);
    setIsSubmitted(false);
    setErrorMessage(null);
    setValidationErrors({});
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (isSubmitted) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
          <CheckCircle2 className="h-8 w-8 text-green-600" />
        </div>
        <h2 className="mb-4 text-2xl font-semibold text-gray-900">
          Thank You!
        </h2>
        <p className="mb-2 max-w-md text-gray-600">
          Your booking request has been received. A member of our team will
          review your request and follow up with a confirmation.
        </p>
        <p className="mb-8 max-w-md text-gray-600">
          If you have questions, email{" "}
          <a
            href="mailto:youth.ed@denverwater.org"
            className="text-blue-600 hover:underline"
          >
            youth.ed@denverwater.org
          </a>{" "}
          or call{" "}
          <a
            href="tel:303-219-0567"
            className="text-blue-600 hover:underline"
          >
            303-219-0567
          </a>
          .
        </p>
        <Button onClick={handleSubmitAnother} size="lg">
          Submit Another Request
        </Button>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-2xl font-semibold text-gray-900">
          Program Booking Request
        </h2>
        <p className="mt-2 text-gray-600">
          Complete this form to request a Denver Water Youth Education program
          for your school. Fields marked with{" "}
          <span className="text-red-500">*</span> are required.
        </p>
      </div>

      {errorMessage && (
        <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4">
          <p className="text-sm text-red-800">{errorMessage}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        {/* ===== Program Selection ===== */}
        <section className="mb-10">
          <h3 className="mb-4 border-b border-gray-200 pb-2 text-lg font-medium text-gray-900">
            Program Selection
          </h3>
          <div className="space-y-5">
            {/* Program Type */}
            <div className="space-y-2">
              <Label htmlFor="programType">
                Program Type <span className="text-red-500">*</span>
              </Label>
              <Select
                value={formData.programType}
                onValueChange={(val) => updateField("programType", val)}
              >
                <SelectTrigger
                  id="programType"
                  className="w-full"
                  aria-invalid={!!validationErrors.programType}
                >
                  <SelectValue placeholder="Select a program" />
                </SelectTrigger>
                <SelectContent>
                  {PROGRAM_TYPES.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {validationErrors.programType && (
                <p className="text-sm text-red-500">
                  {validationErrors.programType}
                </p>
              )}
            </div>

            {/* Grade Level */}
            <div className="space-y-2">
              <Label htmlFor="gradeLevel">
                Grade Level <span className="text-red-500">*</span>
              </Label>
              <Select
                value={formData.gradeLevel}
                onValueChange={(val) => updateField("gradeLevel", val)}
              >
                <SelectTrigger
                  id="gradeLevel"
                  className="w-full"
                  aria-invalid={!!validationErrors.gradeLevel}
                >
                  <SelectValue placeholder="Select grade level" />
                </SelectTrigger>
                <SelectContent>
                  {GRADE_LEVELS.map((grade) => (
                    <SelectItem key={grade} value={grade}>
                      {grade}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {validationErrors.gradeLevel && (
                <p className="text-sm text-red-500">
                  {validationErrors.gradeLevel}
                </p>
              )}
            </div>

            {/* Format */}
            <div className="space-y-2">
              <Label htmlFor="format">
                Format Preference <span className="text-red-500">*</span>
              </Label>
              <Select
                value={formData.format}
                onValueChange={(val) => updateField("format", val)}
              >
                <SelectTrigger
                  id="format"
                  className="w-full"
                  aria-invalid={!!validationErrors.format}
                >
                  <SelectValue placeholder="Select format" />
                </SelectTrigger>
                <SelectContent>
                  {FORMAT_OPTIONS.map((opt) => (
                    <SelectItem key={opt} value={opt}>
                      {opt}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {validationErrors.format && (
                <p className="text-sm text-red-500">
                  {validationErrors.format}
                </p>
              )}
            </div>
          </div>
        </section>

        {/* ===== Scheduling ===== */}
        <section className="mb-10">
          <h3 className="mb-4 border-b border-gray-200 pb-2 text-lg font-medium text-gray-900">
            Scheduling
          </h3>
          <div className="space-y-5">
            {/* Date Options */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Program Date Option 1</Label>
                <Popover open={date1Open} onOpenChange={setDate1Open}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !formData.programDateOption1 && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {formData.programDateOption1
                        ? format(formData.programDateOption1, "PPP")
                        : "Pick a date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={formData.programDateOption1}
                      onSelect={(date) => {
                        updateField("programDateOption1", date);
                        setDate1Open(false);
                      }}
                      disabled={(date) => date < new Date()}
                    />
                  </PopoverContent>
                </Popover>
              </div>

              <div className="space-y-2">
                <Label>Program Date Option 2</Label>
                <Popover open={date2Open} onOpenChange={setDate2Open}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !formData.programDateOption2 && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {formData.programDateOption2
                        ? format(formData.programDateOption2, "PPP")
                        : "Pick a date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={formData.programDateOption2}
                      onSelect={(date) => {
                        updateField("programDateOption2", date);
                        setDate2Open(false);
                      }}
                      disabled={(date) => date < new Date()}
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>

            {/* Total Sessions */}
            <div className="space-y-2">
              <Label htmlFor="totalSessions">Total Sessions</Label>
              <Select
                value={String(formData.totalSessions)}
                onValueChange={(val) =>
                  updateField("totalSessions", parseInt(val, 10))
                }
              >
                <SelectTrigger id="totalSessions" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <SelectItem key={n} value={String(n)}>
                      {n} {n === 1 ? "session" : "sessions"}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Session Times */}
            <div className="space-y-4">
              {Array.from({ length: formData.totalSessions }).map((_, i) => (
                <div key={i} className="space-y-2">
                  <Label className="text-sm font-medium text-gray-700">
                    Session {i + 1} Times
                  </Label>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label
                        htmlFor={`session${i + 1}Start`}
                        className="text-xs text-gray-500"
                      >
                        Start Time
                      </Label>
                      <Input
                        id={`session${i + 1}Start`}
                        type="time"
                        value={formData.sessionTimes[i].start}
                        onChange={(e) =>
                          updateSessionTime(i, "start", e.target.value)
                        }
                      />
                    </div>
                    <div>
                      <Label
                        htmlFor={`session${i + 1}End`}
                        className="text-xs text-gray-500"
                      >
                        End Time
                      </Label>
                      <Input
                        id={`session${i + 1}End`}
                        type="time"
                        value={formData.sessionTimes[i].end}
                        onChange={(e) =>
                          updateSessionTime(i, "end", e.target.value)
                        }
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ===== School Information ===== */}
        <section className="mb-10">
          <h3 className="mb-4 border-b border-gray-200 pb-2 text-lg font-medium text-gray-900">
            School Information
          </h3>
          <div className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="schoolName">
                School Name <span className="text-red-500">*</span>
              </Label>
              <Input
                id="schoolName"
                value={formData.schoolName}
                onChange={(e) => updateField("schoolName", e.target.value)}
                placeholder="Enter school name"
                aria-invalid={!!validationErrors.schoolName}
              />
              {validationErrors.schoolName && (
                <p className="text-sm text-red-500">
                  {validationErrors.schoolName}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="schoolPhone">School Phone</Label>
              <Input
                id="schoolPhone"
                type="tel"
                value={formData.schoolPhone}
                onChange={(e) => updateField("schoolPhone", e.target.value)}
                placeholder="303-555-0100"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="schoolAddress">School Street Address</Label>
              <Input
                id="schoolAddress"
                value={formData.schoolAddress}
                onChange={(e) => updateField("schoolAddress", e.target.value)}
                placeholder="123 Main Street"
              />
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="city">City</Label>
                <Input
                  id="city"
                  value={formData.city}
                  onChange={(e) => updateField("city", e.target.value)}
                  placeholder="Denver"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="zipCode">Zip Code</Label>
                <Input
                  id="zipCode"
                  value={formData.zipCode}
                  onChange={(e) => updateField("zipCode", e.target.value)}
                  placeholder="80202"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="district">School District</Label>
              <Select
                value={formData.district}
                onValueChange={(val) => updateField("district", val)}
              >
                <SelectTrigger id="district" className="w-full">
                  <SelectValue placeholder="Select school district" />
                </SelectTrigger>
                <SelectContent>
                  {DISTRICTS.map((d) => (
                    <SelectItem key={d} value={d}>
                      {d}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </section>

        {/* ===== Contact Information ===== */}
        <section className="mb-10">
          <h3 className="mb-4 border-b border-gray-200 pb-2 text-lg font-medium text-gray-900">
            Contact Information
          </h3>
          <div className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="contactName">
                Contact Name <span className="text-red-500">*</span>
              </Label>
              <Input
                id="contactName"
                value={formData.contactName}
                onChange={(e) => updateField("contactName", e.target.value)}
                placeholder="Your full name"
                aria-invalid={!!validationErrors.contactName}
              />
              {validationErrors.contactName && (
                <p className="text-sm text-red-500">
                  {validationErrors.contactName}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="contactCell">Contact Cell Phone</Label>
              <Input
                id="contactCell"
                type="tel"
                value={formData.contactCell}
                onChange={(e) => updateField("contactCell", e.target.value)}
                placeholder="303-555-0100"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="contactEmail">
                Contact Email <span className="text-red-500">*</span>
              </Label>
              <Input
                id="contactEmail"
                type="email"
                value={formData.contactEmail}
                onChange={(e) => updateField("contactEmail", e.target.value)}
                placeholder="you@school.org"
                aria-invalid={!!validationErrors.contactEmail}
              />
              {validationErrors.contactEmail && (
                <p className="text-sm text-red-500">
                  {validationErrors.contactEmail}
                </p>
              )}
            </div>
          </div>
        </section>

        {/* ===== Program Details ===== */}
        <section className="mb-10">
          <h3 className="mb-4 border-b border-gray-200 pb-2 text-lg font-medium text-gray-900">
            Program Details
          </h3>
          <div className="space-y-5">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="totalStudents">Total Students</Label>
                <Input
                  id="totalStudents"
                  type="number"
                  min="0"
                  value={formData.totalStudents}
                  onChange={(e) =>
                    updateField("totalStudents", e.target.value)
                  }
                  placeholder="e.g. 25"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="totalAdults">Total Adults</Label>
                <Input
                  id="totalAdults"
                  type="number"
                  min="0"
                  value={formData.totalAdults}
                  onChange={(e) =>
                    updateField("totalAdults", e.target.value)
                  }
                  placeholder="e.g. 3"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="specialRequests">
                Special Requests / Instructions
              </Label>
              <Textarea
                id="specialRequests"
                value={formData.specialRequests}
                onChange={(e) =>
                  updateField("specialRequests", e.target.value)
                }
                placeholder="Any accommodations, accessibility needs, or special instructions..."
                rows={4}
              />
            </div>
          </div>
        </section>

        {/* Submit */}
        <div className="border-t border-gray-200 pt-6">
          <Button
            type="submit"
            size="lg"
            className="w-full sm:w-auto"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Submitting...
              </>
            ) : (
              "Submit Booking Request"
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
