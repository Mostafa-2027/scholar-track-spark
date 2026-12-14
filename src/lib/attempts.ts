export interface AttemptState {
  wrong: number[];
  chosen: number | null;
  revealed: boolean;
  solved: boolean;
}

export const initialAttempt = (): AttemptState => ({ wrong: [], chosen: null, revealed: false, solved: false });

export function attemptAnswer(state: AttemptState, index: number, correct: number, count = 4): AttemptState {
  if (state.revealed || state.wrong.includes(index) || index < 0 || index >= count) return state;
  if (index === correct) return { ...state, chosen: index, revealed: true, solved: true };
  const wrong = [...state.wrong, index];
  return { wrong, chosen: index, revealed: wrong.length === count - 1, solved: false };
}

export function surrender(state: AttemptState): AttemptState {
  return { ...state, revealed: true };
}