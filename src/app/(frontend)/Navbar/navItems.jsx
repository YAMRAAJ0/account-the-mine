const navItems = {
  admin: [
    {
      title: 'Dashboard',
      href: '/',
      icon: 'dashboard',
    },
    {
      title: 'Clients',
      icon: 'clients',
      children: [
        { title: 'Accounts', href: '/client/account' },
        { title: 'Transactions', href: '/client/transaction' },
      ],
    },
    {
      title: 'Vendors',
      icon: 'vendors',
      children: [
        { title: 'Accounts', href: '/vendor/account' },
        { title: 'Transactions', href: '/vendor/transaction' },
      ],
    },
    {
      title: 'Expense',
      href: '/expense',
      icon: 'expense',
    },
    {
      title: 'Cash Management',
      href: '/account',
      icon: 'cash',
    },
    {
      title: 'Access Control',
      href: '/access-control',
      icon: 'access',
    },
  ],

  manager: [
    {
      title: 'Dashboard',
      href: '/',
      icon: 'dashboard',
    },
    {
      title: 'Clients',
      icon: 'clients',
      children: [
        { title: 'Accounts', href: '/client/account' },
        { title: 'Transactions', href: '/client/transaction' },
      ],
    },
    {
      title: 'Vendors',
      icon: 'vendors',
      children: [
        { title: 'Accounts', href: '/vendor/account' },
        { title: 'Transactions', href: '/vendor/transaction' },
      ],
    },
    {
      title: 'Cash Management',
      href: '/account',
      icon: 'cash',
    },
  ],

  staff: [
    {
      title: 'Dashboard',
      href: '/',
      icon: 'dashboard',
    },
    {
      title: 'Clients',
      icon: 'clients',
      children: [
        { title: 'Accounts', href: '/client/account' },
        { title: 'Transactions', href: '/client/transaction' },
      ],
    },
    {
      title: 'Vendors',
      icon: 'vendors',
      children: [
        { title: 'Accounts', href: '/vendor/account' },
        { title: 'Transactions', href: '/vendor/transaction' },
      ],
    },
  ],

  guest: [
    {
      title: 'Dashboard',
      href: '/',
      icon: 'dashboard',
    },
    {
      title: 'Clients',
      icon: 'clients',
      children: [
        { title: 'Add Account', href: '/client/account/add' },
        { title: 'Add Voucher', href: '/client/transaction/add-voucher' },
      ],
    },
  ],
}

export default navItems
