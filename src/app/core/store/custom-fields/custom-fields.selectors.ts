import { createFeatureSelector, createSelector } from '@ngrx/store';
import { CustomeFieldsState } from './custom-fields.state';

export const selectCustomFieldsFeature =
  createFeatureSelector<CustomeFieldsState>('customFields');

export const selectCustomFields = createSelector(
  selectCustomFieldsFeature,
  (state) => state.data
);

export const selectLoading = createSelector(
  selectCustomFieldsFeature,
  (state) => state.loading
);