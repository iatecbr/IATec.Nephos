import { NphEmpty } from '@iatec/nephos-react/nph-empty';

/** What an area shows when it has nothing to show: `nph-empty` with the texts of the page. */
export function EmptyState({ heading, description }: { readonly heading: string; readonly description?: string }) {
  return <NphEmpty heading={heading} description={description ?? ''} />;
}
