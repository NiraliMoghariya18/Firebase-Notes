export interface DataList {
  id: string;
  createdAt?: { _seconds: number; _nanoseconds: number } | null;
  description?: string;
  isEnabled?: boolean;
  title?: string;
  updatedAt?: { _seconds: number; _nanoseconds: number } | null;
  createdByName?: string;
  createdByUserId?: string;
  key?: string;
  updatedByName?: string;
  updatedByUserId?: string;
}
