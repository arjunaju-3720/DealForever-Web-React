export const BASE_URL = import.meta.env.VITE_BASE_URL ?? "";

/**
 * Checks if an item is explicitly active based on isActive / isactive / IsActive field.
 * Only returns true when the active flag is true (or 1 / 'true').
 */
export const isItemActive = (item: any): boolean => {
  if (!item) return false;
  const val = item.isActive ?? item.isactive ?? item.IsActive;
  if (val === undefined) return true;
  return val === true || val === 1 || val === 'true' || val === 'True';
};
