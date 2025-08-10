import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: ["./client/index.html", "./client/src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        card: {
          DEFAULT: "var(--card)",
          foreground: "var(--card-foreground)",
        },
        popover: {
          DEFAULT: "var(--popover)",
          foreground: "var(--popover-foreground)",
        },
        primary: {
          DEFAULT: "var(--primary)",
          foreground: "var(--primary-foreground)",
          50: "hsl(263, 70%, 95%)",
          100: "hsl(263, 70%, 90%)",
          200: "hsl(263, 70%, 80%)",
          300: "hsl(263, 70%, 70%)",
          400: "hsl(263, 70%, 60%)",
          500: "var(--primary)",
          600: "hsl(263, 70%, 40%)",
          700: "hsl(263, 70%, 30%)",
          800: "hsl(263, 70%, 20%)",
          900: "hsl(263, 70%, 10%)",
        },
        secondary: {
          DEFAULT: "var(--secondary)",
          foreground: "var(--secondary-foreground)",
        },
        muted: {
          DEFAULT: "var(--muted)",
          foreground: "var(--muted-foreground)",
        },
        accent: {
          DEFAULT: "var(--accent)",
          foreground: "var(--accent-foreground)",
        },
        destructive: {
          DEFAULT: "var(--destructive)",
          foreground: "var(--destructive-foreground)",
        },
        border: "var(--border)",
        input: "var(--input)",
        ring: "var(--ring)",
        chart: {
          "1": "var(--chart-1)",
          "2": "var(--chart-2)",
          "3": "var(--chart-3)",
          "4": "var(--chart-4)",
          "5": "var(--chart-5)",
        },
        sidebar: {
          DEFAULT: "var(--sidebar)",
          foreground: "var(--sidebar-foreground)",
          primary: "var(--sidebar-primary)",
          "primary-foreground": "var(--sidebar-primary-foreground)",
          accent: "var(--sidebar-accent)",
          "accent-foreground": "var(--sidebar-accent-foreground)",
          border: "var(--sidebar-border)",
          ring: "var(--sidebar-ring)",
        },
        // K-pop specific colors
        pink: {
          50: "hsl(330, 81%, 95%)",
          100: "hsl(330, 81%, 90%)",
          200: "hsl(330, 81%, 80%)",
          300: "hsl(330, 81%, 70%)",
          400: "hsl(330, 81%, 60%)",
          500: "hsl(330, 81%, 50%)",
          600: "hsl(330, 81%, 40%)",
          700: "hsl(330, 81%, 30%)",
          800: "hsl(330, 81%, 20%)",
          900: "hsl(330, 81%, 10%)",
        },
        purple: {
          50: "hsl(280, 69%, 95%)",
          100: "hsl(280, 69%, 90%)",
          200: "hsl(280, 69%, 80%)",
          300: "hsl(280, 69%, 70%)",
          400: "hsl(280, 69%, 60%)",
          500: "hsl(280, 69%, 50%)",
          600: "hsl(280, 69%, 40%)",
          700: "hsl(280, 69%, 30%)",
          800: "hsl(280, 69%, 20%)",
          900: "hsl(280, 69%, 10%)",
        },
        gray: {
          50: "hsl(210, 40%, 98%)",
          100: "hsl(210, 40%, 96%)",
          200: "hsl(214, 32%, 91%)",
          300: "hsl(213, 27%, 84%)",
          400: "hsl(215, 20%, 65%)",
          500: "hsl(215, 16%, 47%)",
          600: "hsl(215, 19%, 35%)",
          700: "hsl(215, 25%, 27%)",
          800: "hsl(217, 33%, 17%)",
          900: "hsl(222, 84%, 5%)",
        },
        green: {
          400: "hsl(142, 71%, 55%)",
          500: "hsl(142, 71%, 45%)",
          600: "hsl(142, 71%, 35%)",
          700: "hsl(142, 71%, 25%)",
        },
        blue: {
          400: "hsl(240, 100%, 60%)",
          500: "hsl(240, 100%, 50%)",
          600: "hsl(240, 100%, 40%)",
          700: "hsl(240, 100%, 30%)",
        },
        yellow: {
          400: "hsl(48, 96%, 63%)",
          500: "hsl(48, 96%, 53%)",
          600: "hsl(48, 96%, 43%)",
        },
        red: {
          400: "hsl(0, 84%, 70%)",
          500: "hsl(0, 84%, 60%)",
          600: "hsl(0, 84%, 50%)",
          700: "hsl(0, 84%, 40%)",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "Inter", "system-ui", "sans-serif"],
        serif: ["var(--font-serif)", "Georgia", "serif"],
        mono: ["var(--font-mono)", "Menlo", "Monaco", "monospace"],
      },
      keyframes: {
        "accordion-down": {
          from: {
            height: "0",
          },
          to: {
            height: "var(--radix-accordion-content-height)",
          },
        },
        "accordion-up": {
          from: {
            height: "var(--radix-accordion-content-height)",
          },
          to: {
            height: "0",
          },
        },
        "fade-in": {
          from: {
            opacity: "0",
          },
          to: {
            opacity: "1",
          },
        },
        "fade-out": {
          from: {
            opacity: "1",
          },
          to: {
            opacity: "0",
          },
        },
        "slide-in-from-top": {
          from: {
            transform: "translateY(-100%)",
          },
          to: {
            transform: "translateY(0)",
          },
        },
        "slide-in-from-bottom": {
          from: {
            transform: "translateY(100%)",
          },
          to: {
            transform: "translateY(0)",
          },
        },
        "slide-in-from-left": {
          from: {
            transform: "translateX(-100%)",
          },
          to: {
            transform: "translateX(0)",
          },
        },
        "slide-in-from-right": {
          from: {
            transform: "translateX(100%)",
          },
          to: {
            transform: "translateX(0)",
          },
        },
        "zoom-in": {
          from: {
            transform: "scale(0.95)",
            opacity: "0",
          },
          to: {
            transform: "scale(1)",
            opacity: "1",
          },
        },
        "zoom-out": {
          from: {
            transform: "scale(1)",
            opacity: "1",
          },
          to: {
            transform: "scale(0.95)",
            opacity: "0",
          },
        },
        spin: {
          to: {
            transform: "rotate(360deg)",
          },
        },
        ping: {
          "75%, 100%": {
            transform: "scale(2)",
            opacity: "0",
          },
        },
        pulse: {
          "50%": {
            opacity: "0.5",
          },
        },
        bounce: {
          "0%, 100%": {
            transform: "translateY(-25%)",
            "animation-timing-function": "cubic-bezier(0.8,0,1,1)",
          },
          "50%": {
            transform: "none",
            "animation-timing-function": "cubic-bezier(0,0,0.2,1)",
          },
        },
        "gradient-shift": {
          "0%, 100%": {
            "background-position": "0% 50%",
          },
          "50%": {
            "background-position": "100% 50%",
          },
        },
        float: {
          "0%, 100%": {
            transform: "translateY(0px)",
          },
          "50%": {
            transform: "translateY(-10px)",
          },
        },
        glow: {
          "0%, 100%": {
            "box-shadow": "0 0 5px hsl(var(--primary)), 0 0 10px hsl(var(--primary)), 0 0 15px hsl(var(--primary))",
          },
          "50%": {
            "box-shadow": "0 0 10px hsl(var(--primary)), 0 0 20px hsl(var(--primary)), 0 0 30px hsl(var(--primary))",
          },
        },
        shimmer: {
          "100%": {
            transform: "translateX(100%)",
          },
        },
        dots: {
          "0%, 20%": {
            color: "rgba(0,0,0,0)",
            "text-shadow": ".25em 0 0 rgba(0,0,0,0), .5em 0 0 rgba(0,0,0,0)",
          },
          "40%": {
            color: "white",
            "text-shadow": ".25em 0 0 rgba(0,0,0,0), .5em 0 0 rgba(0,0,0,0)",
          },
          "60%": {
            "text-shadow": ".25em 0 0 white, .5em 0 0 rgba(0,0,0,0)",
          },
          "80%, 100%": {
            "text-shadow": ".25em 0 0 white, .5em 0 0 white",
          },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "fade-in": "fade-in 0.5s ease-out",
        "fade-out": "fade-out 0.5s ease-out",
        "slide-in-from-top": "slide-in-from-top 0.3s ease-out",
        "slide-in-from-bottom": "slide-in-from-bottom 0.3s ease-out",
        "slide-in-from-left": "slide-in-from-left 0.3s ease-out",
        "slide-in-from-right": "slide-in-from-right 0.3s ease-out",
        "zoom-in": "zoom-in 0.3s ease-out",
        "zoom-out": "zoom-out 0.3s ease-out",
        spin: "spin 1s linear infinite",
        ping: "ping 1s cubic-bezier(0, 0, 0.2, 1) infinite",
        pulse: "pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        bounce: "bounce 1s infinite",
        "gradient-shift": "gradient-shift 3s ease infinite",
        float: "float 3s ease-in-out infinite",
        glow: "glow 2s ease-in-out infinite",
        shimmer: "shimmer 2s infinite",
        dots: "dots 1.5s steps(5, end) infinite",
      },
      backdropBlur: {
        xs: "2px",
      },
      spacing: {
        18: "4.5rem",
        88: "22rem",
        112: "28rem",
        128: "32rem",
      },
      maxWidth: {
        "8xl": "88rem",
        "9xl": "96rem",
      },
      zIndex: {
        60: "60",
        70: "70",
        80: "80",
        90: "90",
        100: "100",
      },
      transitionProperty: {
        height: "height",
        spacing: "margin, padding",
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-conic": "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
        "gradient-primary": "linear-gradient(135deg, hsl(var(--primary)) 0%, hsl(var(--kpop-pink)) 100%)",
        "gradient-pink": "linear-gradient(135deg, hsl(var(--kpop-pink)) 0%, hsl(var(--primary)) 100%)",
      },
    },
  },
  plugins: [
    require("tailwindcss-animate"),
    require("@tailwindcss/typography"),
    function({ addUtilities }: any) {
      const newUtilities = {
        '.text-gradient-primary': {
          background: 'linear-gradient(135deg, hsl(var(--primary)) 0%, hsl(var(--kpop-pink)) 100%)',
          '-webkit-background-clip': 'text',
          'background-clip': 'text',
          color: 'transparent',
        },
        '.text-gradient-pink': {
          background: 'linear-gradient(135deg, hsl(var(--kpop-pink)) 0%, hsl(var(--primary)) 100%)',
          '-webkit-background-clip': 'text',
          'background-clip': 'text',
          color: 'transparent',
        },
        '.bg-gradient-primary': {
          background: 'linear-gradient(135deg, hsl(var(--primary)) 0%, hsl(var(--kpop-pink)) 100%)',
        },
        '.bg-gradient-pink': {
          background: 'linear-gradient(135deg, hsl(var(--kpop-pink)) 0%, hsl(var(--primary)) 100%)',
        },
        '.glass': {
          'backdrop-filter': 'blur(12px)',
          background: 'rgba(255, 255, 255, 0.1)',
          border: '1px solid rgba(255, 255, 255, 0.2)',
        },
        '.glass-dark': {
          'backdrop-filter': 'blur(12px)',
          background: 'rgba(0, 0, 0, 0.1)',
          border: '1px solid rgba(0, 0, 0, 0.2)',
        },
      }
      addUtilities(newUtilities, ['responsive', 'hover'])
    }
  ],
} satisfies Config;
