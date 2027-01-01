import type { ReactElement } from "react";
import type { Size } from "../../../types/Types";
import type ExTableExpand from "../ExTableExpand";

export type TableSize = Size;
export type TableVariant = "default" | "transparent";
export type TableExpandElement = ReactElement<
  React.ComponentProps<typeof ExTableExpand>
>;
