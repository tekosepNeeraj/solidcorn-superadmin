import { createReducer, on } from "@ngrx/store";
import { initialState } from "./custom-fields.state";
import * as Actions from './custom-fields.actions';


export const customFieldsReducer = createReducer(
    initialState ,

    on(Actions.loadCustomFields, (state)=>({...state,loading:true})),

    on(Actions.loadCustomeFeildsSuccess, (state,{data})=>({...state,loading:false,data})),

    on(Actions.loadCustomFieldsFailed, (state,{error})=>({ ...state,loading:false,error}))

)