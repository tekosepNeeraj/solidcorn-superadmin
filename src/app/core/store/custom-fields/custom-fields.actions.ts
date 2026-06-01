import { createAction, props } from "@ngrx/store";

export const loadCustomFields = createAction('[CustomFields] Load');

export const loadCustomeFeildsSuccess =createAction( 
    '[CustomFields] Load Success',
     props<{data : []}>()
);

export const loadCustomFieldsFailed = createAction(
    '[CustomFields] Load Failed',
    props<{error :any}>()
);