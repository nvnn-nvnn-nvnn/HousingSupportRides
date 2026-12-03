import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Menu, X, Sun, Moon } from 'lucide-react'
import Button from '../ui/Button'
import { NAV_LINKS } from '../../lib/content'
import { cn } from '../../lib/utils'

function Wordmark() {
  return (
    <a href="/" className="flex items-center" aria-label="Housing Support Rides home">
      {/* Circular badge, so it needs more height than the old horizontal
          wordmark did to read at all. Header is 88px / 100px at md — leave
          ~10px of breathing room, so don't exceed h-16 / md:h-20. If you
          change these, change the header height in BOTH places below AND
          `scroll-padding-top` in global.css, or anchor links land wrong. */}
      <img src="/newlogo.png" alt="Housing Support Rides" className="h-16 w-auto md:h-20" />
    </a>
  )
}

function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)


  // light mode dark mode toggle
  const [theme, setTheme] = useState< 'light' | 'dark' | null>(null)

  // We firstly need to set the theme toggle with useState, we use a string rather than true or false because data-theme  within the css,and localStorage within browser storage are strings





  useEffect( () => {

    if ( document.documentElement.dataset.theme) {

      const currentTheme = document.documentElement.dataset.theme;

      setTheme(currentTheme ==='dark' ? 'dark' : 'light');
    
    } else{ 

      const isDarkMode= window.matchMedia('(prefers-color-scheme: dark)').matches;
      
      setTheme(isDarkMode ? 'dark' : 'light');

    }



  },[])







  const toggleTheme = () => {

    const next = theme === 'light' ? 'dark' : 'light';
    // We need to identify the opposite of each state. If the state is light, we set the next state to dark, and vice versa. 
    // This is because we are toggling between the two states.



    document.documentElement.dataset.theme = next;


    // We set the data-theme attribute on the document element to the next state,
    // which is the opposite of the current state. 
    // This is because we are toggling between the two states.


    try {

      localStorage.setItem('theme', next);

    } catch {


    }

    // We use a try catch blog to set the localStorage item to the next state 
    // because private browsing mode can cause an 
    // error when trying to set localStorage.
    // Line 39 already changed the page colors, but React doesn't know about that. 
    // This updates the button itself (text/icon)."

      
    setTheme(next);

    // We set the state to the next state, 
    // which is the opposite of the current state.


  }








  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Lock body scroll while the mobile overlay is open.
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  return (
    <>
      <header
        className={cn(
          'sticky top-0 z-40 h-[88px] md:h-[100px] w-full transition-[box-shadow,background-color]',
          scrolled
            ? 'border-b border-[var(--border)] bg-[var(--nav-bg)]/80 backdrop-blur-md'
            : 'border-b border-transparent bg-[var(--nav-bg)]',
        )}
      >
        <nav className="mx-auto flex h-full max-w-[1200px] items-center justify-between px-5 md:px-16">
          <Wordmark />

          {/* Center links — desktop only */}
          <ul className="hidden items-center gap-8 lg:flex">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className="text-[15px] font-medium text-[var(--foreground)] transition-colors hover:text-[var(--primary)]"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-3">
            <Button href="/#donate" size="sm" className="px-4 sm:px-5">
              Donate
            </Button>

            {/* <Button type="button" onClick={toggleTheme} size="lg" className="mt-4 w-full">
              {theme === 'dark' ? <Sun /> : <Moon /> ? null: <Sun />}
            </Button> */}


            <button
            
              type="button"
              aria-label={ (theme && theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode')}
              aria-expanded={open}
              onClick={() => toggleTheme()}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full text-[var(--foreground)] hover:bg-[var(--foreground)]/5"
            >
              {/* {theme === 'dark' ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />} */}
              { (theme && theme === 'dark' 
                ? <Sun aria-hidden="true" className="h-6 w-6" />
                : <Moon aria-hidden="true" className="h-6 w-6" />)}



            </button>
            <button
              type="button"
              aria-label="Open menu"
              aria-expanded={open}
              onClick={() => setOpen(true)}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full text-[var(--foreground)] hover:bg-[var(--foreground)]/5 lg:hidden"
            >
              <Menu className="h-6 w-6" />
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile full-screen overlay menu — sibling of <header> so it isn't
          trapped by the header's backdrop-filter containing block. */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-[var(--nav-bg)] px-5 lg:hidden"
          >
            <div className="flex h-[88px] md:h-[100px] shrink-0 items-center justify-between">
              <Wordmark />
              <button
                type="button"
                aria-label="Close menu"
                onClick={() => setOpen(false)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[var(--foreground)] hover:bg-[var(--foreground)]/5"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <ul className="mt-6 flex flex-col gap-2">
              {NAV_LINKS.map((link, i) => (
                <motion.li
                  key={link.href}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.06 + i * 0.05 }}
                >
                  <a
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className="block border-b border-[var(--border)] py-4 font-serif text-2xl text-[var(--foreground)]"
                  >
                    {link.label}
                  </a>
                </motion.li>
              ))}
            </ul>

            <div className="mt-8 pb-8">
              <Button href="/#donate" size="lg" className="w-full" onClick={() => setOpen(false)}>
                Donate
              </Button>
         
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

export default Navbar
