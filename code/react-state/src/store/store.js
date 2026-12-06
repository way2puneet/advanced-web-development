// File: src/store/store.js
import { configureStore } from '@reduxjs/toolkit';
import electivesReducer from './electivesSlice.js';

export const store = configureStore({
  reducer: {
    electives: electivesReducer
  }
});
