import { createSlice } from '@reduxjs/toolkit';
import { CategoryCaseReducers, CategoryState } from '../../types/redux/category-slice.type';

const initialState: CategoryState = {
  categories: [],
  allowUpdateCategoriesFilter: false,
};

export const { reducer: categoryReducer, actions: categoryActions } = createSlice<CategoryState, CategoryCaseReducers>({
  name: 'category',
  initialState,
  reducers: {
    setCategories(state, action) {
      return {
        ...state,
        categories: [...action.payload, ...state.categories],
      };
    },

    setAllowUpdateCategoriesFilter(state, action) {
      return {
        ...state,
        allowUpdateCategoriesFilter: action.payload,
      };
    },
  },
});
