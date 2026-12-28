export interface ExFolderProps {
  color?: string;
  width?: number | string;
  height?: number | string;
  className?: string;
  /** A symbol in the middle of the folder; its size follows the folder, and its color too unless it has its own. */
  icon?: React.ReactNode;
}
