import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { OpendialogService } from '../../../shared/services/dialog/opendialog.service';
import { StateService } from '../../services/state/state.service';

function checkValidity(
  limit: number,
  total: number,
  title: string,
  description: string,
  openDialog: OpendialogService,
): boolean {  
  if (total + 1 <= limit) {
      return true;
  }
  openDialog.openUpgradeDialog({
    message: 'You’ve reached your daily lead creation limit for the free plan',
    title: title,
    description: description,
  });

  return false;
}

function onPlanFree(planCode:string,
  title: string,
  description: string,
  openDialog: OpendialogService,
): boolean {  
     if(planCode!=="free"){
      return true;      
    }
  openDialog.openUpgradeDialog({
    message: 'You’ve reached your daily lead creation limit for the free plan',
    title: title,
    description: description,
  });

  return false;
}

export const planupgradeGuard: CanActivateFn = (route, state) => {
  const _router = inject(Router);
  const _stateService = inject(StateService);
  const _openDialog = inject(OpendialogService);
  const feature = _stateService.getFeature();
  const totalLead = _stateService.getTotalLEad();
  const totalProduct = _stateService.getTotalProduct();
  const totalUser = _stateService.getTotalUser();
  const Limits = JSON.parse(localStorage.getItem('features') || '{}');
  const leadLimit = Limits.limits.leads.perDayLimit;
  const userLimit = Limits.limits.users.max;
  const productLimit = Limits.limits.products.max;

  const planCode = 'paid';

  const leadtitle =
    'You’ve reached your daily lead creation limit for the free plan.';
  const leadDescription =
    'Upgrade your plan to add more leads and grow your pipeline without interruptions.';

  const usertitle =
    'You’ve reached your  free user  limit. Upgrade to add more users.';
  const userDescription =
    'Upgrade your plan to onboard more users and unlock advanced team controls.';

  const assetstitle =
    'You’ve reached the maximum number of assets allowed under your current free plan.';
  const assetsDescription =
    'Asset limit reached. Upgrade to manage more assets.';

  const reviewtitle =
    'You’ve reached your daily lead creation limit for the free plan.';
  const reviewDescription =
    'Upgrade your plan to add more leads and grow your pipeline without interruptions.';
  const freeTitle =
    'You’ve reached your daily lead creation limit for the free plan.';
  const freeDescription =
    'Upgrade your plan to add more leads and grow your pipeline without interruptions.';

 const userType = localStorage.getItem('role');

  if(userType==='SUPERADMIN'){
       return onPlanFree(planCode, freeTitle, freeDescription, _openDialog);
  }

  switch (feature) {
    case 1:
      return checkValidity(
        leadLimit,
        totalLead,
        leadtitle,
        leadDescription,
        _openDialog,
      );

    case 2:
      return checkValidity(
        productLimit,
        totalProduct,
        assetstitle,
        assetsDescription,
        _openDialog,
      );

    case 3:
      return checkValidity(
        userLimit,
        totalUser,
        usertitle,
        userDescription,
        _openDialog,
      );

    case 4:
      return checkValidity(
        userLimit,
        totalUser,
        reviewtitle,
        reviewDescription,
        _openDialog,
      );

      case 6:
        return checkValidity(
        userLimit,
        totalUser,
        reviewtitle,
        reviewDescription,
        _openDialog,
      );

    case 5:
      return onPlanFree(planCode, freeTitle, freeDescription, _openDialog);
  }

  return false;
};
