export const HR_MANAGER_ROLE = "HR_MANAGER";
export const EMPLOYEE_ROLE = "EMPLOYEE";

export type AppRole = typeof HR_MANAGER_ROLE | typeof EMPLOYEE_ROLE;

export function getRole(role: unknown): AppRole {
  return role === HR_MANAGER_ROLE ? HR_MANAGER_ROLE : EMPLOYEE_ROLE;
}

export function isHrManager(role: unknown): boolean {
  return getRole(role) === HR_MANAGER_ROLE;
}
