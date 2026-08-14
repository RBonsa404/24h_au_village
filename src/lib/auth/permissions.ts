import { AdminRole } from "@/generated/prisma/client";

const CMS_ROLES: AdminRole[] = [AdminRole.SUPER_ADMIN, AdminRole.COMMUNICATION];

const CATALOG_WRITE_ROLES: AdminRole[] = [AdminRole.SUPER_ADMIN];

export function canManageCatalog(role?: string | null): boolean {
  return !!role && CATALOG_WRITE_ROLES.includes(role as AdminRole);
}

export function canViewCatalog(role?: string | null): boolean {
  return !!role && [...CATALOG_WRITE_ROLES, AdminRole.FINANCE].includes(role as AdminRole);
}

export function canManageCms(role?: string | null): boolean {
  return !!role && CMS_ROLES.includes(role as AdminRole);
}

export function canManageSettings(role?: string | null): boolean {
  return role === AdminRole.SUPER_ADMIN || role === AdminRole.COMMUNICATION;
}

const ORDERS_VIEW_ROLES: AdminRole[] = [AdminRole.SUPER_ADMIN, AdminRole.FINANCE];

export function canViewOrders(role?: string | null): boolean {
  return !!role && ORDERS_VIEW_ROLES.includes(role as AdminRole);
}

const SCAN_ROLES: AdminRole[] = [AdminRole.SUPER_ADMIN, AdminRole.ACCESS_CONTROL];

export function canScanTickets(role?: string | null): boolean {
  return !!role && SCAN_ROLES.includes(role as AdminRole);
}

export function canManageSecurity(role?: string | null): boolean {
  return role === AdminRole.SUPER_ADMIN;
}

export function canViewAuditLog(role?: string | null): boolean {
  return role === AdminRole.SUPER_ADMIN;
}
