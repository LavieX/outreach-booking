"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Loader2,
  Pencil,
  Plus,
  Trash2,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import type { EducatorWithCount } from "@/lib/types";

export default function EducatorsPage() {
  const [educators, setEducators] = useState<EducatorWithCount[]>([]);
  const [loading, setLoading] = useState(true);

  // Form state
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formName, setFormName] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formSaving, setFormSaving] = useState(false);

  // Delete confirmation
  const [deleteTarget, setDeleteTarget] = useState<EducatorWithCount | null>(
    null
  );
  const [deleting, setDeleting] = useState(false);

  // Fetch educators
  const fetchEducators = useCallback(async () => {
    try {
      const res = await fetch("/api/educators");
      const data: EducatorWithCount[] = await res.json();
      setEducators(data);
    } catch (err) {
      console.error("Failed to fetch educators:", err);
      toast.error("Failed to load educators");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEducators();
  }, [fetchEducators]);

  // Open add form
  const handleAdd = () => {
    setEditingId(null);
    setFormName("");
    setFormEmail("");
    setShowForm(true);
  };

  // Open edit form
  const handleEdit = (educator: EducatorWithCount) => {
    setEditingId(educator.id);
    setFormName(educator.name);
    setFormEmail(educator.email);
    setShowForm(true);
  };

  // Save (create or update)
  const handleSave = async () => {
    if (!formName.trim() || !formEmail.trim()) {
      toast.error("Name and email are required");
      return;
    }

    setFormSaving(true);
    try {
      if (editingId) {
        // Update
        const res = await fetch(`/api/educators/${editingId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: formName.trim(), email: formEmail.trim() }),
        });
        if (!res.ok) throw new Error("Failed to update educator");
        toast.success("Educator updated successfully");
      } else {
        // Create
        const res = await fetch("/api/educators", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: formName.trim(), email: formEmail.trim() }),
        });
        if (!res.ok) throw new Error("Failed to create educator");
        toast.success("Educator added successfully");
      }

      setShowForm(false);
      setEditingId(null);
      setFormName("");
      setFormEmail("");
      await fetchEducators();
    } catch (err) {
      console.error("Failed to save educator:", err);
      toast.error(
        editingId
          ? "Failed to update educator"
          : "Failed to create educator"
      );
    } finally {
      setFormSaving(false);
    }
  };

  // Delete educator
  const handleDelete = async () => {
    if (!deleteTarget) return;

    setDeleting(true);
    try {
      const res = await fetch(`/api/educators/${deleteTarget.id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to delete educator");
      }

      toast.success(`${deleteTarget.name} has been removed`);
      setDeleteTarget(null);
      await fetchEducators();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to delete educator"
      );
    } finally {
      setDeleting(false);
    }
  };

  // Count active bookings for an educator
  const getActiveBookingCount = (educator: EducatorWithCount): number => {
    return educator._count.bookings;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="size-8 animate-spin text-gray-400" />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Educators</h1>
          <p className="mt-1 text-sm text-gray-500">
            View and manage educators who deliver Denver Water educational
            programs.
          </p>
        </div>
        <Button size="sm" onClick={handleAdd}>
          <Plus className="size-4" />
          Add Educator
        </Button>
      </div>

      {educators.length === 0 ? (
        <div className="rounded-lg border border-dashed border-gray-300 py-12 text-center">
          <UserRound className="mx-auto size-10 text-gray-300" />
          <p className="mt-2 text-sm font-medium text-gray-500">
            No educators yet
          </p>
          <p className="text-sm text-gray-400">
            Add your first educator to get started.
          </p>
          <Button size="sm" className="mt-4" onClick={handleAdd}>
            <Plus className="size-4" />
            Add Educator
          </Button>
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-gray-200">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[250px]">Name</TableHead>
                <TableHead className="w-[300px]">Email</TableHead>
                <TableHead className="w-[160px]">Active Bookings</TableHead>
                <TableHead className="w-[120px] text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {educators.map((educator) => (
                <TableRow key={educator.id}>
                  <TableCell className="font-medium text-gray-900">
                    {educator.name}
                  </TableCell>
                  <TableCell className="text-gray-600">
                    {educator.email}
                  </TableCell>
                  <TableCell>
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                        getActiveBookingCount(educator) > 0
                          ? "bg-blue-50 text-blue-700"
                          : "bg-gray-100 text-gray-500"
                      }`}
                    >
                      {getActiveBookingCount(educator)}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon-xs"
                        onClick={() => handleEdit(educator)}
                        title="Edit educator"
                      >
                        <Pencil className="size-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-xs"
                        onClick={() => setDeleteTarget(educator)}
                        title="Delete educator"
                        className="text-gray-500 hover:text-red-600"
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Add/Edit Educator Dialog */}
      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingId ? "Edit Educator" : "Add New Educator"}
            </DialogTitle>
            <DialogDescription>
              {editingId
                ? "Update the educator's name and email address."
                : "Enter the name and email for the new educator."}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div>
              <Label htmlFor="educator-name" className="mb-1.5">
                Name
              </Label>
              <Input
                id="educator-name"
                placeholder="Full name"
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleSave();
                }}
              />
            </div>
            <div>
              <Label htmlFor="educator-email" className="mb-1.5">
                Email
              </Label>
              <Input
                id="educator-email"
                type="email"
                placeholder="educator@denverwater.org"
                value={formEmail}
                onChange={(e) => setFormEmail(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleSave();
                }}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowForm(false)}
              disabled={formSaving}
            >
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={formSaving}>
              {formSaving ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Saving...
                </>
              ) : editingId ? (
                "Update Educator"
              ) : (
                "Add Educator"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={!!deleteTarget}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Delete Educator</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete{" "}
              <span className="font-medium text-gray-900">
                {deleteTarget?.name}
              </span>
              ?
              {deleteTarget && getActiveBookingCount(deleteTarget) > 0 && (
                <span className="mt-2 block text-red-600">
                  This educator has {getActiveBookingCount(deleteTarget)} active
                  booking(s) and cannot be deleted. Please reassign their
                  bookings first.
                </span>
              )}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteTarget(null)}
              disabled={deleting}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={
                deleting ||
                (deleteTarget
                  ? getActiveBookingCount(deleteTarget) > 0
                  : false)
              }
            >
              {deleting ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 className="size-4" />
                  Delete
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
