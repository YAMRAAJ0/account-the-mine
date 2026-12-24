'use client'
import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { Menu, MenuButton, MenuItem, MenuItems } from '@headlessui/react'
import {
  ChevronDownIcon,
  ArrowRightOnRectangleIcon,
  HomeIcon,
  UsersIcon,
  TruckIcon,
  ReceiptPercentIcon,
  BanknotesIcon,
  ShieldCheckIcon,
  ClockIcon,
  UserCircleIcon,
  ArrowsRightLeftIcon,
} from '@heroicons/react/24/outline'
import RouteProgress from '../components/RouteProgress.jsx'
import navItems from './navItems.jsx'

const ICONS = {
  dashboard: HomeIcon,
  accounts: UsersIcon,
  transactions: ArrowsRightLeftIcon,
  clients: UsersIcon,
  vendors: TruckIcon,
  expense: ReceiptPercentIcon,
  cash: BanknotesIcon,
  access: ShieldCheckIcon,
}

function classNames(...classes) {
  return classes.filter(Boolean).join(' ')
}

export default function Navbar() {
  const pathname = usePathname()
  const [user, setUser] = useState(null)
  const [openGroups, setOpenGroups] = useState({ Accounts: true, Transactions: true })

  useEffect(() => {
    try {
      const userData = localStorage.getItem('user')
      if (userData) setUser(JSON.parse(userData))
    } catch (err) {
      console.error('Failed to fetch user data', err)
    }
  }, [])

  const username = useMemo(() => (user?.email ? user.email.split('@')[0] : 'Guest'), [user])
  const userInitial = useMemo(() => (username?.[0] || 'G').toUpperCase(), [username])
  const roleLabel = useMemo(() => (user?.role ? user.role.toUpperCase() : 'USER'), [user])

  const navigation = useMemo(
    () => (user?.role ? navItems[user.role] || navItems.staff : []),
    [user],
  )

  const loginTime = useMemo(
    () =>
      user?.sessions?.[0]?.createdAt
        ? new Date(user.sessions[0].createdAt).toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        })
        : 'N/A',
    [user],
  )

  const expiresTime = useMemo(
    () =>
      user?.sessions?.[0]?.expiresAt
        ? new Date(user.sessions[0].expiresAt).toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        })
        : 'N/A',
    [user],
  )

  const isActive = useCallback(
    (href) => {
      if (!href) return false
      if (href === '/') return pathname === '/'
      return pathname === href || pathname?.startsWith(`${href}/`)
    },
    [pathname],
  )

  useEffect(() => {
    navigation.forEach((item) => {
      if (item.children?.some((child) => isActive(child.href))) {
        setOpenGroups((prev) => (prev[item.title] ? prev : { ...prev, [item.title]: true }))
      }
    })
  }, [pathname, navigation, isActive])

  const toggleGroup = useCallback((title) => {
    setOpenGroups((prev) => ({ ...prev, [title]: !prev[title] }))
  }, [])

  const handleLogout = useCallback(() => {
    localStorage.clear()
    window.location.href = '/api/logout'
  }, [])

  const currentTitle = useMemo(() => {
    if (pathname?.startsWith('/client/account') || pathname?.startsWith('/vendor/account')) return 'Accounts'
    if (pathname?.startsWith('/client/transaction') || pathname?.startsWith('/vendor/transaction')) return 'Transactions'
    for (const item of navigation) {
      if (item.href && isActive(item.href)) return item.title
      if (item.children) {
        const match = item.children.find((c) => isActive(c.href))
        if (match) return `${item.title} / ${match.title}`
      }
    }
    return 'Accounts Management'
  }, [navigation, isActive, pathname])

  const bottomNavItems = useMemo(() => {
    const items = [
      { title: 'Home', href: '/', icon: 'dashboard', match: (p) => p === '/' },
      {
        title: 'Accounts',
        href: user?.role === 'guest' ? '/client/account/add' : '/accounts',
        icon: 'accounts',
        match: (p) =>
          p === '/accounts' ||
          p?.startsWith('/client/account') ||
          p?.startsWith('/vendor/account'),
      },
      {
        title: 'Transact',
        href: user?.role === 'guest' ? '/client/transaction/add-voucher' : '/transactions',
        icon: 'transactions',
        match: (p) =>
          p === '/transactions' ||
          p?.startsWith('/client/transaction') ||
          p?.startsWith('/vendor/transaction'),
      },
    ]
    if (user?.role === 'admin') {
      items.push({
        title: 'Expense',
        href: '/expense',
        icon: 'expense',
        match: (p) => p === '/expense' || p?.startsWith('/expense/'),
      })
    }
    if (user?.role === 'admin' || user?.role === 'manager') {
      items.push({
        title: 'Cash',
        href: '/account',
        icon: 'cash',
        match: (p) => p === '/account' || p?.startsWith('/account/'),
      })
    }
    if (user?.role === 'admin') {
      items.push({
        title: 'Access',
        href: '/access-control',
        icon: 'access',
        match: (p) => p === '/access-control' || p?.startsWith('/access-control/'),
      })
    }
    return items
  }, [user])

  return (
    <>
      {/* Fixed Left Sidebar (Desktop Only) */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-40 lg:flex lg:w-64 lg:flex-col shadow-xl">
        <div className="flex h-full flex-col bg-slate-900 text-slate-200">
          {/* Brand Header */}
          <div className="flex h-16 shrink-0 items-center px-5 border-b border-slate-800">
            <Link href="/" className="flex items-center no-underline">
              <span className="text-base font-extrabold tracking-tight text-white">
                Accounts <span className="text-amber-400">Management</span>
              </span>
            </Link>
          </div>

          {/* Nav Links */}
          <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
            {navigation.map((item) => {
              const Icon = ICONS[item.icon] || HomeIcon
              const hasChildren = Array.isArray(item.children) && item.children.length > 0

              if (hasChildren) {
                const isExpanded = Boolean(openGroups[item.title])
                const childActive = item.children.some((c) => isActive(c.href))

                return (
                  <div key={item.title} className="space-y-1">
                    <button
                      type="button"
                      onClick={() => toggleGroup(item.title)}
                      className={classNames(
                        'flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-semibold transition-all duration-150',
                        childActive
                          ? 'bg-slate-800 text-white'
                          : 'text-slate-300 hover:bg-slate-800/70 hover:text-white',
                      )}
                    >
                      <span className="flex items-center gap-3">
                        <Icon
                          className={classNames(
                            'h-5 w-5 shrink-0',
                            childActive ? 'text-amber-400' : 'text-slate-400',
                          )}
                        />
                        {item.title}
                      </span>
                      <ChevronDownIcon
                        className={classNames(
                          'h-4 w-4 text-slate-400 transition-transform duration-200',
                          isExpanded ? 'rotate-180' : '',
                        )}
                      />
                    </button>

                    {isExpanded && (
                      <div className="ml-4 pl-3 border-l border-slate-700/80 space-y-1 py-0.5">
                        {item.children.map((child) => {
                          const active = isActive(child.href)
                          return (
                            <Link
                              key={child.href}
                              href={child.href}
                              className={classNames(
                                'flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium no-underline transition-all duration-150',
                                active
                                  ? 'bg-amber-500 text-slate-950 font-semibold shadow-sm'
                                  : 'text-slate-400 hover:bg-slate-800/60 hover:text-white',
                              )}
                            >
                              <span
                                className={classNames(
                                  'h-1.5 w-1.5 rounded-full',
                                  active ? 'bg-slate-950' : 'bg-slate-600',
                                )}
                              />
                              {child.title}
                            </Link>
                          )
                        })}
                      </div>
                    )}
                  </div>
                )
              }

              const active = isActive(item.href)
              return (
                <Link
                  key={item.title}
                  href={item.href}
                  className={classNames(
                    'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold no-underline transition-all duration-150',
                    active
                      ? 'bg-amber-500 text-slate-950 shadow-sm'
                      : 'text-slate-300 hover:bg-slate-800/70 hover:text-white',
                  )}
                >
                  <Icon
                    className={classNames(
                      'h-5 w-5 shrink-0',
                      active ? 'text-slate-950' : 'text-slate-400',
                    )}
                  />
                  {item.title}
                </Link>
              )
            })}
          </nav>

          {/* Desktop User Footer */}
          <div className="shrink-0 border-t border-slate-800 p-3 space-y-2.5">
            <div className="rounded-xl bg-slate-800/70 border border-slate-700/60 p-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-amber-500 text-xs font-extrabold text-slate-950 shadow-sm">
                  {userInitial}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-white capitalize truncate m-0">{username}</p>
                  <p className="text-[11px] text-slate-400 truncate m-0">{user?.email || ''}</p>
                </div>
              </div>

              <div className="mt-2.5 pt-2 border-t border-slate-700/60 flex items-center justify-between text-[10px] text-slate-400">
                <span className="inline-flex items-center gap-1">
                  <ClockIcon className="h-3 w-3" /> {loginTime}
                </span>
                <span>Exp: {expiresTime}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs font-semibold text-red-300 hover:bg-red-500 hover:text-white hover:border-red-500 transition-all duration-150"
            >
              <ArrowRightOnRectangleIcon className="h-4 w-4" />
              Sign out
            </button>
          </div>
        </div>
      </aside>

      {/* Slim Top Header Bar */}
      <header className="fixed top-0 left-0 right-0 z-30 lg:left-64 h-16 bg-white/85 backdrop-blur-lg border-b border-slate-200/80 shadow-sm">
        <div className="flex h-full items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2 min-w-0">
            <h2 className="text-sm sm:text-base font-bold text-slate-800 truncate m-0">
              {currentTitle}
            </h2>
          </div>

          {/* Right: Role Pill + Profile / Admin Dropdown (with Logout) */}
          <Menu as="div" className="relative shrink-0">
            <MenuButton className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 pl-2.5 pr-1.5 py-1 hover:bg-amber-100/80 transition focus:outline-none focus:ring-2 focus:ring-amber-400/40">
              <span className="text-[11px] font-bold text-amber-700">{roleLabel}</span>
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-900 text-amber-400 shadow-sm">
                <UserCircleIcon className="h-5 w-5" />
              </span>
            </MenuButton>

            <MenuItems
              transition
              className="absolute right-0 z-50 mt-2 w-56 origin-top-right rounded-2xl bg-white p-1.5 shadow-xl ring-1 ring-slate-200 transition focus:outline-none data-[closed]:scale-95 data-[closed]:opacity-0 data-[enter]:duration-150 data-[leave]:duration-100"
            >
              <div className="px-3 py-2 border-b border-slate-100 mb-1">
                <p className="text-sm font-bold text-slate-900 capitalize truncate m-0">{username}</p>
                <p className="text-xs text-slate-500 truncate m-0">{user?.email || ''}</p>
                <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-[10px] font-bold text-amber-700">
                  <ShieldCheckIcon className="w-3 h-3" /> {roleLabel}
                </span>
              </div>

              <div className="px-3 py-1 text-[11px] text-slate-500 flex items-center justify-between">
                <span className="inline-flex items-center gap-1">
                  <ClockIcon className="w-3.5 h-3.5 text-slate-400" /> Login
                </span>
                <strong className="text-slate-700">{loginTime}</strong>
              </div>
              <div className="px-3 py-1 text-[11px] text-slate-500 flex items-center justify-between mb-1">
                <span className="inline-flex items-center gap-1">
                  <ClockIcon className="w-3.5 h-3.5 text-slate-400" /> Expires
                </span>
                <strong className="text-slate-700">{expiresTime}</strong>
              </div>

              <div className="border-t border-slate-100 pt-1">
                <MenuItem>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-red-600 data-[focus]:bg-red-50 transition"
                  >
                    <ArrowRightOnRectangleIcon className="w-4 h-4" />
                    Logout
                  </button>
                </MenuItem>
              </div>
            </MenuItems>
          </Menu>
        </div>
      </header>

      {/* Mobile Fixed Bottom Icon Navigation */}
      <nav
        aria-label="Mobile bottom navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200/90 bg-white/95 backdrop-blur-lg shadow-[0_-4px_20px_rgba(15,23,42,0.06)] pb-[env(safe-area-inset-bottom)]"
      >
        <div className="flex h-16 items-stretch justify-around px-1">
          {bottomNavItems.map((item) => {
            const Icon = ICONS[item.icon] || HomeIcon
            const active = item.match(pathname)
            return (
              <Link
                key={item.href}
                href={item.href}
                className={classNames(
                  'relative flex flex-1 flex-col items-center justify-center gap-0.5 no-underline transition-colors duration-150',
                  active ? 'text-slate-900' : 'text-slate-400 hover:text-slate-700',
                )}
              >
                {active && (
                  <span className="absolute top-0 h-0.5 w-8 rounded-b-full bg-amber-500" />
                )}
                <span
                  className={classNames(
                    'flex h-8 w-10 items-center justify-center rounded-xl transition-colors duration-150',
                    active ? 'bg-amber-500/15 text-amber-600' : '',
                  )}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <span className={classNames('text-[10px] leading-none', active ? 'font-bold' : 'font-medium')}>
                  {item.title}
                </span>
              </Link>
            )
          })}
        </div>
      </nav>

      <RouteProgress />
    </>
  )
}
