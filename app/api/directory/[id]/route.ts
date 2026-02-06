import { NextResponse } from "next/server";

import { assertHrManager, getApiSession } from "@/lib/api-auth";
import { directoryListingInputSchema } from "@/lib/directory-schema";
import { prisma } from "@/lib/prisma";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, { params }: RouteContext) {
  const session = await getApiSession(_request);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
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
        },
      },
      _count: {
        select: {
          reports: true,
        },
      },
    },
  });

  if (!listing) {
    return NextResponse.json({ error: "Listing not found." }, { status: 404 });
  }

  return NextResponse.json({ listing });
}

export async function PATCH(request: Request, { params }: RouteContext) {
  const isHr = await assertHrManager(request);
  if (!isHr) {
    return NextResponse.json({ error: "Only HR managers can update listings." }, { status: 403 });
  }

  const { id } = await params;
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

  if (managerId === id) {
    return NextResponse.json({ error: "A listing cannot report to itself." }, { status: 400 });
  }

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
    const listing = await prisma.directoryListing.update({
      where: { id },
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

    return NextResponse.json({ listing });
  } catch {
    return NextResponse.json({ error: "Could not update listing." }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: RouteContext) {
  const isHr = await assertHrManager(request);
  if (!isHr) {
    return NextResponse.json({ error: "Only HR managers can delete listings." }, { status: 403 });
  }

  const { id } = await params;

  try {
    await prisma.directoryListing.delete({
      where: { id },
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Could not delete listing." }, { status: 500 });
  }
}
