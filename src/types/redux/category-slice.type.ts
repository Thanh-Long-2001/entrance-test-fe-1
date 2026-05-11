import { AppCaseReducers } from '../common/app-case-reducer.type';
import { CategoryItem } from '../requests/category.type';

export type CategoryState = {
  categories: CategoryItem[];
  allowUpdateCategoriesFilter: boolean;
};

export type CategoryCaseReducers = AppCaseReducers<
  CategoryState,
  {
    setCategories: CategoryItem[];
    setAllowUpdateCategoriesFilter: boolean;
  }
>;
