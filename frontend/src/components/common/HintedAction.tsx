import Tooltip from '@mui/material/Tooltip';
import type { ReactElement } from 'react';

interface HintedActionProps {
  hint: string;
  children: ReactElement;
}

/** A tooltip that also works around a disabled button. */
export const HintedAction = ({ hint, children }: HintedActionProps) => (
  <Tooltip title={hint}>
    <span>{children}</span>
  </Tooltip>
);
