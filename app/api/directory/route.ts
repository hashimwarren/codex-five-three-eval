import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { assertHrManager, getApiSession } from "@/lib/api-auth";
import { directoryListingInputSchema } from "@/lib/directory-schema";

export async function GET(request: Request) {
  const session = await getApiSession(request);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q")?.trim();

  const listings = await prisma.directoryListing.findMany({
    where: query
      ? {
          OR: [
            { firstName: { contains: query, mode: "insensitive" } },
            { lastName: { contains: query, mode: "insensitive" } },
            { title: { contains: query, mode: "insensitive" } },
            { department: { contains: query, mode: "insensitive" } },
            { email: { contains: query, mode: "insensitive" } },
          ],
        }
      : undefined,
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

  return NextResponse.json({ listings });
}

export async function POST(request: Request) {
  const isHr = await assertHrManager(request);
  if (!isHr) {
    return NextResponse.json({ error: "Only HR managers can create listings." }, { status: 403 });
  }

  const payload = await request.json();
  const parsed = directoryListingInputSchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid listing payload.",
        details: parsed.error.flatten(),
      },
      { status: 400 },
    );
  }

  const input = parsed.data;
  const managerId = input.isExecutive ? null : input.managerId;

  if (managerId) {
    const manager = await prisma.directoryListing.findUnique({
      where: { id: managerId },
      select: { id: true },
    });

    if (!manager) {
      return NextResponse.json({ error: "Manager not found." }, { status: 400 });
    }
  }

  try {
    const listing = await prisma.directoryListing.create({
      data: {
        ...input,
        managerId: managerId ?? null,
        phone: input.phone ?? null,
        location: input.location ?? null,
        bio: input.bio ?? null,
      },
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
    });

    return NextResponse.json({ listing }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Could not create listing." }, { status: 500 });
  }
}
