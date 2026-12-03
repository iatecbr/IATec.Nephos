import { messagesPtBr } from './messages.pt-BR';
import type { Messages } from './messages';

/** The texts of the interface. The proof application has one language, so this is the dictionary itself; a second language would read it from a context here. */
export function useMessages(): Messages {
  return messagesPtBr;
}
