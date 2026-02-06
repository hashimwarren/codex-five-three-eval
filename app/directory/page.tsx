import { redirect } from "next/navigation";

import { DirectoryClient } from "@/components/directory/directory-client";
import { prisma } from "@/lib/prisma";
import { getRole } from "@/lib/roles";
import { getServerSession } from "@/lib/session";

export default async function DirectoryPage() {
  const session = await getServerSession();

  if (!session) {
    redirect("/sign-in");
  }

  const listings = await prisma.directoryListing.findMany({
    include: {
      manager: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
        },
      },
      _count: {
        select: {
          reports: true,
        },
      },
    },
    orderBy: [{ isExecutive: "desc" }, { lastName: "asc" }, { firstName: "asc" }],
  });

  const user = session.user as Record<string, unknown>;
  const role = getRole(user.role);

  return (
    <DirectoryClient
      currentUser={{
        name: String(user.name ?? "User"),
        email: String(user.email ?? ""),
      }}
      role={role}
      initialListings={listings}
    />
  );
}
