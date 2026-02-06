"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { authClient } from "@/lib/auth-client";
import { EMPLOYEE_ROLE, HR_MANAGER_ROLE, type AppRole } from "@/lib/roles";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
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

type Listing = {
  id: string;
  firstName: string;
  lastName: string;
  title: string;
  department: string;
  email: string;
  phone: string | null;
  location: string | null;
  bio: string | null;
  profilePhotoUrl: string;
  isExecutive: boolean;
  managerId: string | null;
  manager: { id: string; firstName: string; lastName: string } | null;
  _count: { reports: number };
};

type ListingFormState = {
  firstName: string;
  lastName: string;
  title: string;
  department: string;
  email: string;
  phone: string;
  location: string;
  bio: string;
  profilePhotoUrl: string;
  isExecutive: boolean;
  managerId: string;
};

const EMPTY_FORM: ListingFormState = {
  firstName: "",
  lastName: "",
  title: "",
  department: "",
  email: "",
  phone: "",
  location: "",
  bio: "",
  profilePhotoUrl: "",
  isExecutive: false,
  managerId: "",
};

function listingToForm(listing: Listing): ListingFormState {
  return {
    firstName: listing.firstName,
    lastName: listing.lastName,
    title: listing.title,
    department: listing.department,
    email: listing.email,
    phone: listing.phone ?? "",
    location: listing.location ?? "",
    bio: listing.bio ?? "",
    profilePhotoUrl: listing.profilePhotoUrl,
    isExecutive: listing.isExecutive,
    managerId: listing.managerId ?? "",
  };
}

function displayName(listing: Listing) {
  return `${listing.firstName} ${listing.lastName}`;
}

function initials(listing: Pick<Listing, "firstName" | "lastName">) {
  return `${listing.firstName[0] ?? ""}${listing.lastName[0] ?? ""}`.toUpperCase();
}

type Props = {
  currentUser: {
    name: string;
    email: string;
  };
  role: AppRole;
  initialListings: Listing[];
};

export function DirectoryClient({ currentUser, role, initialListings }: Props) {
  const router = useRouter();
  const canManage = role === HR_MANAGER_ROLE;
  const [isMounted, setIsMounted] = useState(false);

  const [query, setQuery] = useState("");
  const [listings, setListings] = useState(initialListings);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingListing, setEditingListing] = useState<Listing | null>(null);
  const [formState, setFormState] = useState<ListingFormState>(EMPTY_FORM);
  const [isSaving, setIsSaving] = useState(false);

  const executives = useMemo(
    () =>
      listings.filter(
        (listing) => listing.isExecutive && (!editingListing || listing.id !== editingListing.id),
      ),
    [listings, editingListing],
  );

  useEffect(() => {
    setIsMounted(true);
  }, []);

  async function loadListings(currentQuery: string) {
    const params = new URLSearchParams();
    if (currentQuery.trim()) {
      params.set("q", currentQuery.trim());
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/directory${params.size ? `?${params}` : ""}`, {
        cache: "no-store",
      });
      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error ?? "Could not load listings.");
      }

      setListings(payload.listings);
    } catch (fetchError) {
      setError(fetchError instanceof Error ? fetchError.message : "Could not load listings.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    const timeout = setTimeout(() => {
      void loadListings(query);
    }, 300);

    return () => clearTimeout(timeout);
  }, [query]);

  function openCreateDialog() {
    setEditingListing(null);
    setFormState(EMPTY_FORM);
    setError(null);
    setIsDialogOpen(true);
  }

  function openEditDialog(listing: Listing) {
    setEditingListing(listing);
    setFormState(listingToForm(listing));
    setError(null);
    setIsDialogOpen(true);
  }

  function updateField<Key extends keyof ListingFormState>(key: Key, value: ListingFormState[Key]) {
    setFormState((current) => ({
      ...current,
      [key]: value,
    }));
  }

  async function submitForm(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSaving(true);

    const payload = {
      ...formState,
      managerId: formState.isExecutive ? null : formState.managerId || null,
      phone: formState.phone || null,
      location: formState.location || null,
      bio: formState.bio || null,
    };

    const response = await fetch(editingListing ? `/api/directory/${editingListing.id}` : "/api/directory", {
      method: editingListing ? "PATCH" : "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const result = await response.json();
    setIsSaving(false);

    if (!response.ok) {
      setError(result.error ?? "Could not save listing.");
      return;
    }

    setIsDialogOpen(false);
    setFormState(EMPTY_FORM);
    setEditingListing(null);
    await loadListings(query);
  }

  async function deleteListing(listing: Listing) {
    if (!window.confirm(`Delete ${displayName(listing)} from the directory?`)) {
      return;
    }

    const response = await fetch(`/api/directory/${listing.id}`, {
      method: "DELETE",
    });
    const result = await response.json();

    if (!response.ok) {
      setError(result.error ?? "Could not delete listing.");
      return;
    }

    await loadListings(query);
  }

  async function signOut() {
    await authClient.signOut();
    router.push("/sign-in");
    router.refresh();
  }

  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 px-6 py-8">
      <Card>
        <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <CardTitle>Employee Directory</CardTitle>
            <p className="text-sm text-muted-foreground">
              Signed in as {currentUser.name} ({currentUser.email})
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={canManage ? "default" : "secondary"}>
              {canManage ? "HR Manager" : "Employee"}
            </Badge>
            <Button variant="outline" asChild>
              <Link href="/teams">Teams</Link>
            </Button>
            <Button variant="outline" onClick={signOut}>
              Sign out
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <Input
              placeholder="Search by name, title, department, or email..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            {canManage && isMounted ? (
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button onClick={openCreateDialog}>Add listing</Button>
                </DialogTrigger>
                <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>{editingListing ? "Edit listing" : "Create listing"}</DialogTitle>
                    <DialogDescription>
                      HR managers can create, update, and delete entries.
                    </DialogDescription>
                  </DialogHeader>
                  <form className="space-y-4" onSubmit={submitForm}>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="firstName">First name</Label>
                        <Input
                          id="firstName"
                          value={formState.firstName}
                          onChange={(event) => updateField("firstName", event.target.value)}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="lastName">Last name</Label>
                        <Input
                          id="lastName"
                          value={formState.lastName}
                          onChange={(event) => updateField("lastName", event.target.value)}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="title">Title</Label>
                        <Input
                          id="title"
                          value={formState.title}
                          onChange={(event) => updateField("title", event.target.value)}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="department">Department</Label>
                        <Input
                          id="department"
                          value={formState.department}
                          onChange={(event) => updateField("department", event.target.value)}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input
                          id="email"
                          type="email"
                          value={formState.email}
                          onChange={(event) => updateField("email", event.target.value)}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="phone">Phone</Label>
                        <Input
                          id="phone"
                          value={formState.phone}
                          onChange={(event) => updateField("phone", event.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="location">Location</Label>
                        <Input
                          id="location"
                          value={formState.location}
                          onChange={(event) => updateField("location", event.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="profilePhotoUrl">Profile photo URL</Label>
                        <Input
                          id="profilePhotoUrl"
                          type="url"
                          value={formState.profilePhotoUrl}
                          onChange={(event) => updateField("profilePhotoUrl", event.target.value)}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Listing type</Label>
                        <Select
                          value={formState.isExecutive ? "executive" : "report"}
                          onValueChange={(value) => {
                            const isExecutive = value === "executive";
                            setFormState((current) => ({
                              ...current,
                              isExecutive,
                              managerId: isExecutive ? "" : current.managerId,
                            }));
                          }}
                        >
                          <SelectTrigger className="w-full">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="report">Report</SelectItem>
                            <SelectItem value="executive">Executive</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Manager</Label>
                        <Select
                          disabled={formState.isExecutive}
                          value={formState.managerId || "none"}
                          onValueChange={(value) =>
                            updateField("managerId", value === "none" ? "" : value)
                          }
                        >
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="No manager" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="none">No manager</SelectItem>
                            {executives.map((executive) => (
                              <SelectItem key={executive.id} value={executive.id}>
                                {displayName(executive)}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="bio">Bio</Label>
                      <Textarea
                        id="bio"
                        value={formState.bio}
                        onChange={(event) => updateField("bio", event.target.value)}
                      />
                    </div>
                    {error ? <p className="text-sm text-destructive">{error}</p> : null}
                    <div className="flex justify-end gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          setIsDialogOpen(false);
                          setEditingListing(null);
                          setError(null);
                        }}
                      >
                        Cancel
                      </Button>
                      <Button type="submit" disabled={isSaving}>
                        {isSaving ? "Saving..." : editingListing ? "Update listing" : "Create listing"}
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            ) : null}
          </div>
          {error ? <p className="text-sm text-destructive">{error}</p> : null}
          {isLoading ? <p className="text-sm text-muted-foreground">Loading listings...</p> : null}
        </CardContent>
      </Card>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {listings.map((listing) => (
          <Card key={listing.id}>
            <CardHeader className="space-y-3">
              <div className="flex items-center gap-3">
                <Avatar className="size-12">
                  <AvatarImage src={listing.profilePhotoUrl} alt={displayName(listing)} />
                  <AvatarFallback>{initials(listing)}</AvatarFallback>
                </Avatar>
                <div className="space-y-1">
                  <CardTitle className="text-base">{displayName(listing)}</CardTitle>
                  <p className="text-sm text-muted-foreground">{listing.title}</p>
                </div>
              </div>
              <div className="flex gap-2">
                <Badge variant={listing.isExecutive ? "default" : "secondary"}>
                  {listing.isExecutive ? "Executive" : "Report"}
                </Badge>
                <Badge variant="outline">{listing.department}</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-muted-foreground">
              <p>{listing.email}</p>
              {listing.phone ? <p>{listing.phone}</p> : null}
              {listing.location ? <p>{listing.location}</p> : null}
              {listing.manager ? (
                <p>
                  Manager: {listing.manager.firstName} {listing.manager.lastName}
                </p>
              ) : null}
              {listing.isExecutive ? <p>Direct reports: {listing._count.reports}</p> : null}
              {listing.bio ? <p className="pt-1 text-foreground">{listing.bio}</p> : null}
              {canManage ? (
                <div className="flex gap-2 pt-2">
                  <Button size="sm" variant="secondary" asChild>
                    <Link href={`/directory/${listing.id}`}>View</Link>
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => openEditDialog(listing)}>
                    Edit
                  </Button>
                  <Button size="sm" variant="destructive" onClick={() => deleteListing(listing)}>
                    Delete
                  </Button>
                </div>
              ) : (
                <div className="pt-2">
                  <Button size="sm" variant="secondary" asChild>
                    <Link href={`/directory/${listing.id}`}>View</Link>
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </section>

      {listings.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-sm text-muted-foreground">
            No listings matched your search.
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardContent className="pt-6 text-xs text-muted-foreground">
          Access level: {role === EMPLOYEE_ROLE ? "Search-only employee access." : "Full HR CRUD access."}
        </CardContent>
      </Card>
    </main>
  );
}
