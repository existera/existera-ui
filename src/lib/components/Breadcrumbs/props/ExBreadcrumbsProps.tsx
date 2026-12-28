import type {
  BreacrumbsSize,
  BreadcrumbsColor,
} from "../types/ExBreadcrumbsType";

export interface ExBreadcrumbsProps {
  children: React.ReactNode;
  separator?: React.ReactNode;
  color?: BreadcrumbsColor;
  size?: BreacrumbsSize;
  /** Shows at most this many items (2 or more): the first, a "…" menu with the ones in between, and the last. */
  maxItems?: number;
  /** False keeps the path on one line and cuts off names that do not fit. */
  wrap?: boolean;
}
