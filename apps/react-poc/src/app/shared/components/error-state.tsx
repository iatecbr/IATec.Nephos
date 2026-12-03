import { NphButton } from '@iatec/nephos-react/nph-button';
import { NphEmpty } from '@iatec/nephos-react/nph-empty';

/** What an area shows when its data could not load, with the way to try again. */
export function ErrorState({ heading, description, retryText, onRetry }: { readonly heading: string; readonly description?: string; readonly retryText: string; readonly onRetry: () => void }) {
  return (
    <>
      <NphEmpty heading={heading} description={description ?? ''} />
      <div style={{ display: 'flex', justifyContent: 'center', marginBlockStart: 'var(--nph-space-stack)' }}>
        <NphButton severity="primary" emphasis="outline" onClick={onRetry}>{retryText}</NphButton>
      </div>
    </>
  );
}
