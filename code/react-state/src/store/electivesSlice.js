// File: src/store/electivesSlice.js
// PART B – Redux Toolkit: global state for the elective subjects.
import { createSlice } from '@reduxjs/toolkit';

export const MAX_ELECTIVES = 2;

const electivesSlice = createSlice({
  name: 'electives',
  initialState: { selected: [], submitted: false },
  reducers: {
    electiveAdded(state, action) {
      const name = action.payload;
      // Immer lets us write "mutating" code; Redux still receives a new object
      if (state.selected.length < MAX_ELECTIVES && !state.selected.includes(name)) {
        state.selected.push(name);
      }
    },
    electiveRemoved(state, action) {
      state.selected = state.selected.filter((e) => e !== action.payload);
    },
    electivesCleared(state) {
      state.selected = [];
      state.submitted = false;
    },
    electivesSubmitted(state) {
      if (state.selected.length === MAX_ELECTIVES) state.submitted = true;
    }
  }
});

export const { electiveAdded, electiveRemoved, electivesCleared, electivesSubmitted } =
  electivesSlice.actions;

// Selector functions: read a piece of the global state
export const selectElectives = (state) => state.electives.selected;
export const selectSubmitted = (state) => state.electives.submitted;

export default electivesSlice.reducer;
