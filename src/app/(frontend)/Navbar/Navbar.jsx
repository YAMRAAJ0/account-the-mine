'use client'
import { Disclosure, DisclosureButton, DisclosurePanel, Menu, MenuButton, MenuItem, MenuItems } from '@headlessui/react'
import { Bars3Icon, XMarkIcon, ArrowRightOnRectangleIcon, ClockIcon, ShieldCheckIcon } from '@heroicons/react/24/outline'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { usePathname } from 'next/navigation'
import RouteProgress from '../components/RouteProgress.jsx'
import Link from 'next/link'
import navItems from './navItems.jsx'

function classNames(...classes) {
  return classes.filter(Boolean).join(' ')
}

export default function Navbar() {
  const pathname = usePathname()
  const [user, setUser] = useState(null)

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
        ? new Date(user.sessions[0].createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        : 'N/A',
    [user],
  )

  const expiresTime = useMemo(
    () =>
      user?.sessions?.[0]?.expiresAt
        ? new Date(user.sessions[0].expiresAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        : 'N/A',
    [user],
  )

  const isActive = useCallback(
    (href) => {
      if (href === '/') return pathname === '/'
      return pathname === href || pathname?.startsWith(`${href}/`)
    },
    [pathname],
  )

  const handleLogout = useCallback(() => {
    localStorage.clear()
    window.location.href = '/api/logout'
  }, [])

  return (
    <>
      <Disclosure
        as="nav"
        className="fixed top-0 left-0 right-0 z-50 bg-white/85 backdrop-blur-lg border-b border-slate-200/80 shadow-sm"
      >
        <div className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8">
          <div className="relative flex h-16 items-center justify-between gap-3">
            {/* Mobile menu toggle */}
            <div className="flex items-center sm:hidden">
              <DisclosureButton className="inline-flex items-center justify-center rounded-lg p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition">
                <span className="sr-only">Open main menu</span>
                <Bars3Icon aria-hidden="true" className="block size-6 group-data-[open]:hidden" />
                <XMarkIcon aria-hidden="true" className="hidden size-6 group-data-[open]:block" />
              </DisclosureButton>
            </div>

            {/* Brand + Desktop nav */}
            <div className="flex flex-1 items-center justify-center sm:justify-start gap-6 min-w-0">
              <Link href="/" prefetch={false} className="flex items-center gap-2.5 no-underline shrink-0 group">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 p-1.5 shadow-sm transition group-hover:scale-105">
                  <img alt="Jodhpur Mines" src="/png.png" className="h-full w-full object-contain" />
                </div>
                <div className="hidden sm:flex flex-col leading-tight">
                  <span className="text-sm font-bold tracking-tight text-slate-900">Jodhpur Mines</span>
                  <span className="text-[10px] font-medium uppercase tracking-wider text-amber-600">Ledger</span>
                </div>
              </Link>

              <div className="hidden sm:flex items-center gap-1 overflow-x-auto no-scrollbar">
                {navigation.map((item) => {
                  const active = isActive(item.href)
                  return (
                    <Link
                      key={item.title}
                      href={item.href}
                      prefetch={false}
                      className={classNames(
                        'px-3 py-1.5 rounded-lg text-sm font-medium no-underline whitespace-nowrap transition-all duration-150',
                        active
                          ? 'bg-slate-900 text-white shadow-sm'
                          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
                      )}
                    >
                      {item.title}
                    </Link>
                  )
                })}
              </div>
            </div>

            {/* User Menu */}
            <div className="flex items-center gap-2 shrink-0">
              <span className="hidden md:inline-flex items-center rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700">
                {roleLabel}
              </span>

              <Menu as="div" className="relative">
                <MenuButton className="flex items-center gap-2 rounded-full pl-1 pr-2.5 py-1 hover:bg-slate-100 transition focus:outline-none focus:ring-2 focus:ring-indigo-500/30">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-slate-800 to-slate-950 text-xs font-bold text-amber-400 shadow-sm">
                    {userInitial}
                  </span>
                  <span className="hidden lg:block text-sm font-medium text-slate-700 capitalize">
                    {username}
                  </span>
                </MenuButton>

                <MenuItems
                  transition
                  className="absolute right-0 z-50 mt-2 w-56 origin-top-right rounded-2xl bg-white p-1.5 shadow-xl ring-1 ring-slate-200 transition focus:outline-none data-[closed]:scale-95 data-[closed]:opacity-0 data-[enter]:duration-150 data-[leave]:duration-100"
                >
                  <div className="px-3 py-2 border-b border-slate-100 mb-1">
                    <p className="text-sm font-semibold text-slate-900 capitalize truncate m-0">{username}</p>
                    <p className="text-xs text-slate-500 truncate m-0">{user?.email || ''}</p>
                    <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
                      <ShieldCheckIcon className="w-3 h-3" /> {roleLabel}
                    </span>
                  </div>

                  <div className="px-3 py-1.5 text-xs text-slate-500 flex items-center gap-2">
                    <ClockIcon className="w-3.5 h-3.5 text-slate-400" />
                    <span>Login: <strong className="text-slate-700">{loginTime}</strong></span>
                  </div>
                  <div className="px-3 py-1.5 text-xs text-slate-500 flex items-center gap-2 mb-1">
                    <ClockIcon className="w-3.5 h-3.5 text-slate-400" />
                    <span>Expires: <strong className="text-slate-700">{expiresTime}</strong></span>
                  </div>

                  <div className="border-t border-slate-100 pt-1">
                    <MenuItem>
                      <button
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-red-600 data-[focus]:bg-red-50 transition"
                      >
                        <ArrowRightOnRectangleIcon className="w-4 h-4" />
                        Sign out
                      </button>
                    </MenuItem>
                  </div>
                </MenuItems>
              </Menu>
            </div>
          </div>
        </div>

        {/* Mobile navigation drawer */}
        <DisclosurePanel className="sm:hidden border-t border-slate-200 bg-white/95 backdrop-blur-lg">
          <div className="space-y-1 px-3 py-3">
            {navigation.map((item) => {
              const active = isActive(item.href)
              return (
                <DisclosureButton
                  key={item.title}
                  as={Link}
                  href={item.href}
                  prefetch={false}
                  className={classNames(
                    'block rounded-xl px-3.5 py-2.5 text-sm font-medium no-underline transition',
                    active
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-700 hover:bg-slate-100',
                  )}
                >
                  {item.title}
                </DisclosureButton>
              )
            })}
          </div>
        </DisclosurePanel>
      </Disclosure>
      <RouteProgress />
    </>
  )
}
