/** @type {import('tailwindcss').Config} */

// The palette is five colours and no more. Anything that looks like a grey in
// the UI is navy at an opacity (text-navy/60, border-navy/10) so a screenshot
// can never contain a sixth hue we did not choose.
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    // `spacing` is REPLACED, not extended. Only 4/8/16/24/32/48 exist, so an
    // off-scale class like p-3 (12px) silently produces nothing and the drift
    // shows up on screen instead of hiding in a diff.
    spacing: {
      0: '0px',
      px: '1px',
      1: '4px',
      2: '8px',
      4: '16px',
      6: '24px',
      8: '32px',
      12: '48px',
    },
    // One radius, the same way there is one shadow depth. Cards, controls and
    // the role switcher all round by 4px so nothing looks borrowed from a
    // different design system.
    borderRadius: {
      none: '0px',
      DEFAULT: '4px',
      full: '9999px',
    },
    colors: {
      transparent: 'transparent',
      current: 'currentColor',
      white: '#FFFFFF',
      bg: '#FAF8F4',
      navy: '#132A47',
      green: '#2E7D5B',
      gold: '#C8952B',
      coral: '#D4573D',
    },
    extend: {
      fontFamily: {
        // Fraunces carries the display voice; Inter carries everything read
        // at body size, including every number in a table.
        display: ['Fraunces', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      // Layout dimensions, not spacing. Kept off the spacing scale on purpose
      // so nobody reaches for w-sidebar as a padding value.
      width: {
        sidebar: '240px',
      },
      height: {
        topbar: '64px',
      },
      // Defines the content region on a page that has no content yet, so the
      // shell reads as a page waiting to be filled rather than a card adrift.
      minHeight: {
        region: '320px',
      },
      // One shadow depth for the whole app. See CLAUDE.md UI conventions.
      boxShadow: {
        card: '0 1px 2px rgba(19, 42, 71, 0.06)',
      },
    },
  },
  plugins: [],
}
