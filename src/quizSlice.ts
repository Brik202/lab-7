import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export type QuizQuestionType = 'single' | 'multiple' | 'matching' | 'sorting';

export type QuizState = {
  singleAnswers: Record<string, string>;
  multipleAnswers: Record<string, string[]>;
  matchingAnswers: Record<string, Record<string, string>>;
  sortingAnswers: Record<string, string[]>;
  isChecked: boolean;
};

const initialState: QuizState = {
  singleAnswers: {},
  multipleAnswers: {},
  matchingAnswers: {},
  sortingAnswers: {
    q4: ['breaking-bad', 'stranger-things', 'friends', 'sherlock'],
    q6: ['the-crown', 'game-of-thrones', 'dark', 'friends'],
  },
  isChecked: false,
};

const quizSlice = createSlice({
  name: 'quiz',
  initialState,
  reducers: {
    setSingleAnswer: (state, action: PayloadAction<{ questionId: string; answerId: string }>) => {
      state.singleAnswers[action.payload.questionId] = action.payload.answerId;
      state.isChecked = false;
    },
    toggleMultipleAnswer: (state, action: PayloadAction<{ questionId: string; answerId: string }>) => {
      const currentAnswers = state.multipleAnswers[action.payload.questionId] ?? [];
      const hasAnswer = currentAnswers.includes(action.payload.answerId);

      state.multipleAnswers[action.payload.questionId] = hasAnswer
        ? currentAnswers.filter((answerId) => answerId !== action.payload.answerId)
        : [...currentAnswers, action.payload.answerId];
      state.isChecked = false;
    },
    setMatchingAnswer: (state, action: PayloadAction<{ questionId: string; leftId: string; rightId: string }>) => {
      state.matchingAnswers[action.payload.questionId] = {
        ...(state.matchingAnswers[action.payload.questionId] ?? {}),
        [action.payload.leftId]: action.payload.rightId,
      };
      state.isChecked = false;
    },
    moveSortingItem: (state, action: PayloadAction<{ questionId: string; itemId: string; direction: 'up' | 'down' }>) => {
      const currentOrder = state.sortingAnswers[action.payload.questionId] ?? [];
      const currentIndex = currentOrder.indexOf(action.payload.itemId);

      if (currentIndex === -1) {
        return;
      }

      const nextIndex = action.payload.direction === 'up' ? currentIndex - 1 : currentIndex + 1;

      if (nextIndex < 0 || nextIndex >= currentOrder.length) {
        return;
      }

      const nextOrder = [...currentOrder];
      [nextOrder[currentIndex], nextOrder[nextIndex]] = [nextOrder[nextIndex], nextOrder[currentIndex]];
      state.sortingAnswers[action.payload.questionId] = nextOrder;
      state.isChecked = false;
    },
    checkQuiz: (state) => {
      state.isChecked = true;
    },
    resetQuiz: () => initialState,
  },
});

export const {
  setSingleAnswer,
  toggleMultipleAnswer,
  setMatchingAnswer,
  moveSortingItem,
  checkQuiz,
  resetQuiz,
} = quizSlice.actions;

export default quizSlice.reducer;
