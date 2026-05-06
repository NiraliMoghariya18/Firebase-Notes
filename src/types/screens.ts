export interface DataList {
  createdAt?: { _seconds: number; _nanoseconds: number } | null;
  createdByName: string;
  createdByUserId: string;
  description?: string;
  id: string;
  isEnabled?: boolean;
  key: string;
  title?: string;
  updatedAt?: { _seconds: number; _nanoseconds: number } | null;
  updatedByName: string;
  updatedByUserId: string;
}
