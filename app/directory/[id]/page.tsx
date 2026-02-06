import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "@/lib/session";

type EmployeePageProps = {
  params: Promise<{ id: string }>;
};

function initials(firstName: string, lastName: string) {
  return `${firstName[0] ?? ""}${lastName[0] ?? ""}`.toUpperCase();
}

export default async function EmployeePage({ params }: EmployeePageProps) {
  const session = await getServerSession();
  if (!session) {
    redirect("/sign-in");
  }

  const { id } = await params;

  const listing = await prisma.directoryListing.findUnique({
    where: { id },
    include: {
      manager: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          title: true,
          department: true,
          profilePhotoUrl: true,
        },
      },
      reports: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          title: true,
          department: true,
          profilePhotoUrl: true,
        },
        orderBy: [{ lastName: "asc" }, { firstName: "asc" }],
      },
    },
  });

  if (!listing) {
    notFound();
  }

  const fullName = `${listing.firstName} ${listing.lastName}`;

  return (
    <main className="mx-auto w-full max-w-5xl space-y-6 px-6 py-8">
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" asChild>
          <Link href="/directory">Back to directory</Link>
        </Button>
        <Button variant="outline" asChild>
          <Link href="/teams">View teams</Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <Avatar className="size-16">
              <AvatarImage src={listing.profilePhotoUrl} alt={fullName} />
              <AvatarFallback>{initials(listing.firstName, listing.lastName)}</AvatarFallback>
            </Avatar>
            <div className="space-y-1">
              <CardTitle className="text-2xl">{fullName}</CardTitle>
              <p className="text-muted-foreground">{listing.title}</p>
              <div className="flex gap-2">
                <Badge variant={listing.isExecutive ? "default" : "secondary"}>
                  {listing.isExecutive ? "Executive" : "Report"}
                </Badge>
                <Badge variant="outline">{listing.department}</Badge>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <p>Email: {listing.email}</p>
          {listing.phone ? <p>Phone: {listing.phone}</p> : null}
          {listing.location ? <p>Location: {listing.location}</p> : null}
          {listing.bio ? <p className="pt-1 text-foreground">{listing.bio}</p> : null}
        </CardContent>
      </Card>

      {listing.manager ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Reports To</CardTitle>
          </CardHeader>
          <CardContent>
            <Link
              href={`/directory/${listing.manager.id}`}
              className="flex items-center gap-3 rounded-md border p-3 transition-colors hover:bg-muted/40"
            >
              <Avatar className="size-10">
                <AvatarImage
                  src={listing.manager.profilePhotoUrl}
                  alt={`${listing.manager.firstName} ${listing.manager.lastName}`}
                />
                <AvatarFallback>
                  {initials(listing.manager.firstName, listing.manager.lastName)}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-medium text-foreground">
                  {listing.manager.firstName} {listing.manager.lastName}
                </p>
                <p className="text-sm text-muted-foreground">{listing.manager.title}</p>
              </div>
            </Link>
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Direct Reports</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {listing.reports.length > 0 ? (
            listing.reports.map((report) => (
              <Link
                key={report.id}
                href={`/directory/${report.id}`}
                className="flex items-center gap-3 rounded-md border p-3 transition-colors hover:bg-muted/40"
              >
                <Avatar className="size-10">
                  <AvatarImage
                    src={report.profilePhotoUrl}
                    alt={`${report.firstName} ${report.lastName}`}
                  />
                  <AvatarFallback>{initials(report.firstName, report.lastName)}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-medium text-foreground">
                    {report.firstName} {report.lastName}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {report.title} · {report.department}
                  </p>
                </div>
              </Link>
            ))
          ) : (
            <p className="text-sm text-muted-foreground">No direct reports.</p>
          )}
        </CardContent>
      </Card>
    </main>
  );
}
