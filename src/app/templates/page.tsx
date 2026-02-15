"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { format } from "date-fns";
import {
  ChevronDown,
  ChevronRight,
  Copy,
  Loader2,
  Save,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

import { MERGE_FIELDS } from "@/lib/types";
import type { EmailTemplate } from "@/lib/types";

export default function TemplatesPage() {
  const [templates, setTemplates] = useState<EmailTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [editSubject, setEditSubject] = useState("");
  const [editBody, setEditBody] = useState("");
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const bodyRef = useRef<HTMLTextAreaElement>(null);

  // Fetch templates
  useEffect(() => {
    fetch("/api/templates")
      .then((res) => res.json())
      .then((data: EmailTemplate[]) => {
        setTemplates(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to fetch templates:", err);
        toast.error("Failed to load templates");
        setLoading(false);
      });
  }, []);

  // Expand a template for editing
  const handleExpand = useCallback(
    (template: EmailTemplate) => {
      if (expandedId === template.id) {
        setExpandedId(null);
        setDirty(false);
        return;
      }
      setExpandedId(template.id);
      setEditSubject(template.subject);
      setEditBody(template.body);
      setDirty(false);
    },
    [expandedId]
  );

  // Save template changes
  const handleSave = async () => {
    if (!expandedId) return;

    setSaving(true);
    try {
      const res = await fetch(`/api/templates/${expandedId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject: editSubject,
          body: editBody,
        }),
      });

      if (!res.ok) {
        throw new Error("Failed to save template");
      }

      const updated: EmailTemplate = await res.json();

      setTemplates((prev) =>
        prev.map((t) => (t.id === updated.id ? updated : t))
      );
      setDirty(false);
      toast.success("Template saved successfully");
    } catch (err) {
      console.error("Failed to save template:", err);
      toast.error("Failed to save template");
    } finally {
      setSaving(false);
    }
  };

  // Insert merge field at cursor position in textarea
  const insertMergeField = (field: string) => {
    const tag = `{{${field}}}`;
    const textarea = bodyRef.current;
    if (!textarea) {
      setEditBody((prev) => prev + tag);
      setDirty(true);
      return;
    }

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const newBody =
      editBody.substring(0, start) + tag + editBody.substring(end);
    setEditBody(newBody);
    setDirty(true);

    // Restore focus and cursor position after the inserted field
    requestAnimationFrame(() => {
      textarea.focus();
      const newPos = start + tag.length;
      textarea.setSelectionRange(newPos, newPos);
    });
  };

  // Copy merge field to clipboard
  const copyMergeField = (field: string) => {
    navigator.clipboard.writeText(`{{${field}}}`);
    toast.success(`Copied {{${field}}} to clipboard`);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="size-8 animate-spin text-gray-400" />
      </div>
    );
  }

  // Separate confirmation and follow-up templates
  const confirmationTemplates = templates.filter((t) => !t.isFollowUp);
  const followUpTemplates = templates.filter((t) => t.isFollowUp);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Email Templates</h1>
        <p className="mt-1 text-sm text-gray-500">
          Manage confirmation and follow-up email templates for each program
          type. Click a template to edit its subject and body.
        </p>
      </div>

      {/* Confirmation Templates */}
      <div className="mb-8">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-500">
          Confirmation Templates ({confirmationTemplates.length})
        </h2>
        <div className="overflow-hidden rounded-lg border border-gray-200">
          {confirmationTemplates.map((template, index) => (
            <div
              key={template.id}
              className={index > 0 ? "border-t border-gray-200" : ""}
            >
              {/* Template row */}
              <button
                type="button"
                onClick={() => handleExpand(template)}
                className="flex w-full items-center gap-4 px-4 py-3 text-left hover:bg-gray-50"
              >
                {expandedId === template.id ? (
                  <ChevronDown className="size-4 shrink-0 text-gray-400" />
                ) : (
                  <ChevronRight className="size-4 shrink-0 text-gray-400" />
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-3">
                    <span className="font-medium text-gray-900">
                      {template.templateName}
                    </span>
                    <Badge variant="secondary" className="text-xs">
                      {template.programType}
                    </Badge>
                  </div>
                </div>
                <span className="shrink-0 text-xs text-gray-400">
                  Updated{" "}
                  {format(new Date(template.updatedAt), "MMM d, yyyy")}
                </span>
              </button>

              {/* Expanded editor */}
              {expandedId === template.id && (
                <div className="border-t border-gray-100 bg-gray-50 px-4 py-5">
                  <div className="flex gap-6">
                    {/* Editor side */}
                    <div className="min-w-0 flex-1 space-y-4">
                      <div>
                        <Label className="mb-1.5 text-sm font-medium text-gray-700">
                          Subject Line
                        </Label>
                        <Input
                          value={editSubject}
                          onChange={(e) => {
                            setEditSubject(e.target.value);
                            setDirty(true);
                          }}
                          className="bg-white font-mono text-sm"
                        />
                      </div>
                      <div>
                        <Label className="mb-1.5 text-sm font-medium text-gray-700">
                          Email Body
                        </Label>
                        <Textarea
                          ref={bodyRef}
                          value={editBody}
                          onChange={(e) => {
                            setEditBody(e.target.value);
                            setDirty(true);
                          }}
                          className="min-h-[400px] bg-white font-mono text-sm leading-relaxed"
                          style={{ fieldSizing: "content" }}
                        />
                      </div>
                      <div className="flex items-center gap-3">
                        <Button
                          size="sm"
                          onClick={handleSave}
                          disabled={saving || !dirty}
                        >
                          {saving ? (
                            <>
                              <Loader2 className="size-4 animate-spin" />
                              Saving...
                            </>
                          ) : (
                            <>
                              <Save className="size-4" />
                              Save Changes
                            </>
                          )}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setExpandedId(null);
                            setDirty(false);
                          }}
                        >
                          <X className="size-4" />
                          Close
                        </Button>
                        {dirty && (
                          <span className="text-xs text-amber-600">
                            Unsaved changes
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Merge fields sidebar */}
                    <div className="w-56 shrink-0">
                      <div className="rounded-lg border border-gray-200 bg-white">
                        <div className="border-b border-gray-200 px-3 py-2">
                          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                            Merge Fields
                          </p>
                          <p className="mt-0.5 text-xs text-gray-400">
                            Click to insert at cursor
                          </p>
                        </div>
                        <div className="max-h-[400px] overflow-y-auto p-2">
                          {MERGE_FIELDS.map((field) => (
                            <div
                              key={field}
                              className="group flex items-center gap-1"
                            >
                              <button
                                type="button"
                                onClick={() => insertMergeField(field)}
                                className="flex-1 rounded px-2 py-1 text-left font-mono text-xs text-gray-700 hover:bg-blue-50 hover:text-blue-700"
                              >
                                {`{{${field}}}`}
                              </button>
                              <button
                                type="button"
                                onClick={() => copyMergeField(field)}
                                className="rounded p-1 opacity-0 hover:bg-gray-100 group-hover:opacity-100"
                                title="Copy to clipboard"
                              >
                                <Copy className="size-3 text-gray-400" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Follow-Up Templates */}
      {followUpTemplates.length > 0 && (
        <div>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-500">
            Follow-Up Templates ({followUpTemplates.length})
          </h2>
          <div className="overflow-hidden rounded-lg border border-gray-200">
            {followUpTemplates.map((template, index) => (
              <div
                key={template.id}
                className={index > 0 ? "border-t border-gray-200" : ""}
              >
                <button
                  type="button"
                  onClick={() => handleExpand(template)}
                  className="flex w-full items-center gap-4 px-4 py-3 text-left hover:bg-gray-50"
                >
                  {expandedId === template.id ? (
                    <ChevronDown className="size-4 shrink-0 text-gray-400" />
                  ) : (
                    <ChevronRight className="size-4 shrink-0 text-gray-400" />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-3">
                      <span className="font-medium text-gray-900">
                        {template.templateName}
                      </span>
                      <Badge
                        variant="outline"
                        className="border-amber-200 bg-amber-50 text-xs text-amber-700"
                      >
                        Follow-Up
                      </Badge>
                    </div>
                  </div>
                  <span className="shrink-0 text-xs text-gray-400">
                    Updated{" "}
                    {format(new Date(template.updatedAt), "MMM d, yyyy")}
                  </span>
                </button>

                {expandedId === template.id && (
                  <div className="border-t border-gray-100 bg-gray-50 px-4 py-5">
                    <div className="flex gap-6">
                      <div className="min-w-0 flex-1 space-y-4">
                        <div>
                          <Label className="mb-1.5 text-sm font-medium text-gray-700">
                            Subject Line
                          </Label>
                          <Input
                            value={editSubject}
                            onChange={(e) => {
                              setEditSubject(e.target.value);
                              setDirty(true);
                            }}
                            className="bg-white font-mono text-sm"
                          />
                        </div>
                        <div>
                          <Label className="mb-1.5 text-sm font-medium text-gray-700">
                            Email Body
                          </Label>
                          <Textarea
                            ref={bodyRef}
                            value={editBody}
                            onChange={(e) => {
                              setEditBody(e.target.value);
                              setDirty(true);
                            }}
                            className="min-h-[400px] bg-white font-mono text-sm leading-relaxed"
                            style={{ fieldSizing: "content" }}
                          />
                        </div>
                        <div className="flex items-center gap-3">
                          <Button
                            size="sm"
                            onClick={handleSave}
                            disabled={saving || !dirty}
                          >
                            {saving ? (
                              <>
                                <Loader2 className="size-4 animate-spin" />
                                Saving...
                              </>
                            ) : (
                              <>
                                <Save className="size-4" />
                                Save Changes
                              </>
                            )}
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setExpandedId(null);
                              setDirty(false);
                            }}
                          >
                            <X className="size-4" />
                            Close
                          </Button>
                          {dirty && (
                            <span className="text-xs text-amber-600">
                              Unsaved changes
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="w-56 shrink-0">
                        <div className="rounded-lg border border-gray-200 bg-white">
                          <div className="border-b border-gray-200 px-3 py-2">
                            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                              Merge Fields
                            </p>
                            <p className="mt-0.5 text-xs text-gray-400">
                              Click to insert at cursor
                            </p>
                          </div>
                          <div className="max-h-[400px] overflow-y-auto p-2">
                            {MERGE_FIELDS.map((field) => (
                              <div
                                key={field}
                                className="group flex items-center gap-1"
                              >
                                <button
                                  type="button"
                                  onClick={() => insertMergeField(field)}
                                  className="flex-1 rounded px-2 py-1 text-left font-mono text-xs text-gray-700 hover:bg-blue-50 hover:text-blue-700"
                                >
                                  {`{{${field}}}`}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => copyMergeField(field)}
                                  className="rounded p-1 opacity-0 hover:bg-gray-100 group-hover:opacity-100"
                                  title="Copy to clipboard"
                                >
                                  <Copy className="size-3 text-gray-400" />
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
