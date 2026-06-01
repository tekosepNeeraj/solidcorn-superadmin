
export interface NavItem {
  label: string;
  path: string;
  icon: string; // use string keys like 'dashboard', 'tables', etc.
  group?: string;
  title?:string;
}

export const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', path: '/admin/dashboard', icon: 'dashboard', title:'Admin Dashboard'},
  { label: 'Analytics', path: '/analytics', icon: 'tables', title:'Profile Analytics'},
  { label: 'Leads', path: '/admin/lead-management', icon: 'tables',title:'Manage Leads' },
  { label: 'Role Permission', path: '/admin/role-permission', icon: 'billing',title:'Role Permission' },
  { label: 'Products', path: '/admin/produts', icon: 'virtual-reality',title:'Manage Products'},
  { label: 'Profile', path: '/admin/profile', icon: 'profile',title:'Manage Profile' },
  { label: 'Review', path: '/admin/review', icon: 'profile',title:'Review'  },
  // { label: 'Profile', path: '/profile', icon: 'profile' ,group: 'Account pages'},
  // { label: 'Sign In', path: '/sign-in', icon: 'sign-in' },
  // { label: 'Sign Up', path: '/sign-up', icon: 'sign-up' },
];
