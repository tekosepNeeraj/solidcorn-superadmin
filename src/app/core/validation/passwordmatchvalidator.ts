import { AbstractControl, ValidationErrors } from '@angular/forms';

export function passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
  const newPassword = control.get('newpassword');
  const confirmPassword = control.get('confirmpassword');

  if (!newPassword || !confirmPassword) {
    return null;
  }

  // If confirm password is empty, don't show mismatch yet
  if (!confirmPassword.value) {
    return null;
  }

  return newPassword.value === confirmPassword.value
    ? null
    : { passwordMismatch: true };
}
