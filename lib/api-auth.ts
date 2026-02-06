import { auth } from "@/lib/auth";
import { getRole, isHrManager } from "@/lib/roles";

export async function getApiSession(request: Request) {
  return auth.api.getSession({
    headers: request.headers,
  });
}

export async function getApiRole(request: Request) {
  const session = await getApiSession(request);
  const role = getRole((session?.user as Record<string, unknown> | undefined)?.role);

  return { session, role };
}

export async function assertHrManager(request: Request) {
  const { session, role } = await getApiRole(request);
  return session && isHrManager(role);
}
