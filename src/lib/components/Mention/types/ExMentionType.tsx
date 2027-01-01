export interface ExMentionUser {
  id: string;
  username: string;
  name: string;
  avatar?: string;
}

export type MentionTarget = HTMLInputElement | HTMLTextAreaElement;

export interface MentionState {
  element: MentionTarget;
  query: string;
  start: number;
  end: number;
}

export interface PopupPosition {
  /** Set below the text cursor; `bottom` is set above it. */
  top?: number;
  bottom?: number;
  left: number;
  width: number;
  maxHeight: number;
}
