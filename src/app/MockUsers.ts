export const MockUsers= [
  {
    id: 1,
    name: 'Super Admin',
    email: 'superadmin@gmail.com',
    password: 'superadmin123',
    idParent: 0,
    authToken: 'sdfscmbfdvmfnxvc',
    role: 'super_admin',
    permissions: {
      dashboard: [
        { manage: true, add: true, delete: false, view:'true', label: 'Manage' },
        { manage: true, add: true, delete: false, view:'true', label: 'Add/update' },
        { manage: true, add: true, delete: false, view:'true', label: 'Delete' }
      ],
      products: [
        { manage: true, add: true, delete: false, view:'true', label: 'Manage' },
        { manage: true, add: true, delete: false,view:'true', label: 'Add/update' },
        { manage: true, add: true, delete: false,view:'true', label: 'Delete' }
      ],
      reports: [
        { manage: true, add: true, delete: false,view:'true', label: 'Manage' },
        { manage: true, add: true, delete: false,view:'true', label: 'Add/update' },
        { manage: true, add: true, delete: false,view:'true', label: 'Delete' }
      ],
      lead: [
        { manage: true, add: true, delete: false,view:'true', label: 'Manage' },
        { manage: true, add: true, delete: false,view:'true', label: 'Add/update' },
        { manage: true, add: true, delete: false,view:'true', label: 'Delete' }
      ],
      departments: [
        { manage: true, add: true, delete: false, view:'true', label: 'Manage' },
        { manage: true, add: true, delete: false, view:'true', label: 'Add/update' },
        { manage: true, add: true, delete: false, view:'true', label: 'Delete' }
      ],
      settings: [
        { manage: true, add: true, delete: false, view:'true', label: 'Manage' },
        { manage: true, add: true, delete: false, view:'true', label: 'Add/update' },
        { manage: true, add: true, delete: false, view:'true', label: 'Delete' }
      ],
      rolePermission: [
        { manage: true, add: true, delete: false, view:'true', label: 'Manage' },
        { manage: true, add: true, delete: false, view:'true', label: 'Add/update' },
        { manage: true, add: true, delete: false, view:'true', label: 'Delete' }
      ]
    }
  },
  {
    id: 2,
    name: 'Admin',
    email: 'admin@gmail.com',
    password: 'admin123',
    idParent: 0,
    authToken: 'sdfscmbfdvmfnxvc',
    role: 'admin',
    permissions: {
      // dashboard: [
      //   { manage: true, add: true, delete: false, label: 'Manage' },
      //   { manage: true, add: true, delete: false, label: 'Add/update' },
      //   { manage: true, add: true, delete: false, label: 'Delete' }
      // ],
      users: [
        { manage: true, add: true, delete: false, view:'true', label: 'Manage' },
        { manage: true, add: true, delete: false, view:'true', label: 'Add/update' },
        { manage: true, add: true, delete: false, view:'true', label: 'Delete' }
      ],
      reports: [
        { manage: true, add: true, delete: false, view:'true', label: 'Manage' },
        { manage: true, add: true, delete: false, view:'true', label: 'Add/update' },
        { manage: true, add: true, delete: false, view:'true', label: 'Delete' }
      ],
      banners: [
        { manage: true, add: true, delete: false, view:'true', label: 'Manage' },
        { manage: true, add: true, delete: false, view:'true', label: 'Add/update' },
        { manage: true, add: true, delete: false, view:'true', label: 'Delete' }
      ],
      rolePermission: [
        { manage: true, add: true, delete: false, view:'true', label: 'Manage' },
        { manage: true, add: true, delete: false, view:'true', label: 'Add/update' },
        { manage: true, add: true, delete: false, view:'true', label: 'Delete' }
      ]
    }
  }
];
