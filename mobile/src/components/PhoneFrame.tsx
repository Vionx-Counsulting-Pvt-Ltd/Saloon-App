import type { ReactNode } from 'react';

/** Only the browser version draws a phone frame; see PhoneFrame.web.tsx. */
export const PhoneFrame = ({ children }: { children: ReactNode }) => children;
