'use client';

import { IntakeForm } from './IntakeForm';

export function IntakeStep(props) {
  return <IntakeForm {...props} onSubmitted={() => window.location.reload()} />;
}
