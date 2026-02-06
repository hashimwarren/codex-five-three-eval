import Link from "next/link";
import { redirect } from "next/navigation";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "@/lib/session";

function initials(firstName: string, lastName: string) {
  return `${firstName[0] ?? ""}${lastName[0] ?? ""}`.toUpperCase();
}

export default async function TeamsPage() {
  const session = await getServerSession();
  if (!session) {
    redirect("/sign-in");
  }

  const teams = await prisma.directoryListing.findMany({
    where: {
      reports: {
        some: {},
      },
    },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      title: true,
      department: true,
      profilePhotoUrl: true,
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
    orderBy: [{ lastName: "asc" }, { firstName: "asc" }],
  });

  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 px-6 py-8">
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" asChild>
          <Link href="/directory">Back to directory</Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Teams</CardTitle>
          <p className="text-sm text-muted-foreground">
            Each team shows the manager and their direct reports.
          </p>
        </CardHeader>
      </Card>

      <section className="grid gap-4 md:grid-cols-2">
        {teams.map((manager) => (
          <Card key={manager.id}>
            <CardHeader className="space-y-3">
              <CardTitle className="text-base">Manager</CardTitle>
              <Link
                href={`/directory/${manager.id}`}
                className="flex items-center gap-3 rounded-md border p-3 transition-colors hover:bg-muted/40"
              >
                <Avatar className="size-10">
                  <AvatarImage
                    src={manager.profilePhotoUrl}
                    alt={`${manager.firstName} ${manager.lastName}`}
                  />
                  <AvatarFallback>{initials(manager.firstName, manager.lastName)}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-medium text-foreground">
                    {manager.firstName} {manager.lastName}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {manager.title} · {manager.department}
                  </p>
                </div>
              </Link>
              <Badge variant="secondary">{manager.reports.length} reports</Badge>
            </CardHeader>
            <CardContent className="space-y-2">
              {manager.reports.map((report) => (
                <Link
                  key={report.id}
                  href={`/directory/${report.id}`}
                  className="flex items-center gap-3 rounded-md border p-3 transition-colors hover:bg-muted/40"
                >
                  <Avatar className="size-9">
                    <AvatarImage
                      src={report.profilePhotoUrl}
                      alt={`${report.firstName} ${report.lastName}`}
                    />
                    <AvatarFallback>{initials(report.firstName, report.lastName)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      {report.firstName} {report.lastName}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {report.title} · {report.department}
                    </p>
                  </div>
                </Link>
              ))}
            </CardContent>
          </Card>
        ))}
      </section>
    </main>
  );
}
