/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        // ── Light design system ───────────────────────────────────
        fcbg:        "#FAFAF8",          // warm off-white background
        fcsurface:   "#FFFFFF",          // pure white surface
        fcsurface2:  "#F5F3EE",          // warm neutral surface
        fcsurface3:  "#EDE9E0",          // slightly deeper warm neutral
        fcprimary:   "#E8715A",          // muted coral — primary accent
        fcaccent:    "#6B9080",          // sage green — secondary accent
        fcenergy:    "#D4924A",          // warm amber
        fcsuccess:   "#4CAF84",          // fresh green
        fcwarning:   "#D4924A",          // amber warning
        fcdanger:    "#D65745",          // soft red
        fcborder:    "rgba(0,0,0,0.08)", // subtle border
        fcborder2:   "rgba(0,0,0,0.14)", // slightly more visible border
        fctext:      "#1A1A1A",          // near-black text
        fcmuted:     "#8A8A8A",          // medium muted
        fcmuted2:    "#5A5A5A",          // darker muted / secondary text

        // ── Legacy aliases (kept so any stray refs don't break) ──
        coral:       "#E8715A",
        navy:        "#FAFAF8",
        muted:       "#8A8A8A",
        offwhite:    "#F5F3EE",
      },
      fontFamily: {
        sans:    ["Inter", "system-ui", "sans-serif"],
        heading: ["'Playfair Display'", "Georgia", "serif"],
        display: ["'Space Grotesk'", "system-ui", "sans-serif"],
      },
      backgroundImage: {
        "gradient-primary": "linear-gradient(135deg, #E8715A 0%, #D4924A 100%)",
        "gradient-sage":    "linear-gradient(135deg, #6B9080 0%, #4CAF84 100%)",
        "gradient-surface": "linear-gradient(135deg, #FFFFFF 0%, #F5F3EE 100%)",
        "gradient-card":    "linear-gradient(135deg, rgba(232,113,90,0.04) 0%, rgba(107,144,128,0.04) 100%)",
        "gradient-hero":    "linear-gradient(135deg, #FAFAF8 0%, #F0EDE6 50%, #EDE9E0 100%)",
        "gradient-warm":    "linear-gradient(135deg, #FDF8F5 0%, #FAF3EE 100%)",
      },
      animation: {
        // Page & element entrances
        "page-enter":      "pageEnter 0.45s cubic-bezier(0.16, 1, 0.3, 1) both",
        "fade-in":         "fadeIn 0.35s ease-out both",
        "slide-up":        "slideUp 0.45s cubic-bezier(0.16, 1, 0.3, 1) both",
        "card-enter":      "cardEnter 0.5s cubic-bezier(0.16, 1, 0.3, 1) both",
        "scale-in":        "scaleIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) both",

        // Stagger helpers
        "stagger-1":       "cardEnter 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.05s both",
        "stagger-2":       "cardEnter 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.10s both",
        "stagger-3":       "cardEnter 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.15s both",
        "stagger-4":       "cardEnter 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.20s both",

        // Looping
        "shimmer":         "shimmer 1.6s linear infinite",
        "online-pulse":    "onlinePulse 2s ease-out infinite",
        "pulse-slow":      "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "bounce-subtle":   "bounceSubtle 2.4s ease-in-out infinite",
        "float":           "float 5s ease-in-out infinite",
        "float-delayed":   "float 5s ease-in-out 1.5s infinite",
        "float-slow":      "float 7s ease-in-out 0.8s infinite",
        "spin-slow":       "spin 2s linear infinite",
        "gradient-x":      "gradientX 4s ease infinite",
        "slide-in-left":   "slideInLeft 0.45s cubic-bezier(0.16, 1, 0.3, 1) both",
      },
      keyframes: {
        pageEnter: {
          "0%":   { opacity: "0", transform: "translateY(16px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        fadeIn: {
          "0%":   { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%":   { opacity: "0", transform: "translateY(20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        cardEnter: {
          "0%":   { opacity: "0", transform: "translateY(12px) scale(0.99)" },
          "100%": { opacity: "1", transform: "translateY(0) scale(1)" },
        },
        scaleIn: {
          "0%":   { opacity: "0", transform: "scale(0.92)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
        slideInLeft: {
          "0%":   { opacity: "0", transform: "translateX(-20px)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
        shimmer: {
          "0%":   { backgroundPosition: "-400px 0" },
          "100%": { backgroundPosition: "400px 0" },
        },
        onlinePulse: {
          "0%":   { transform: "scale(1)",   opacity: "0.8" },
          "70%":  { transform: "scale(2.2)", opacity: "0" },
          "100%": { transform: "scale(1)",   opacity: "0" },
        },
        bounceSubtle: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%":      { transform: "translateY(-5px)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%":      { transform: "translateY(-18px)" },
        },
        gradientX: {
          "0%, 100%": { backgroundPosition: "0% 50%" },
          "50%":      { backgroundPosition: "100% 50%" },
        },
      },
      backdropBlur: {
        xs: "2px",
      },
      boxShadow: {
        // Light-theme shadows — soft, warm, no glow
        "card":         "0 1px 3px rgba(0,0,0,0.06), 0 4px 16px rgba(0,0,0,0.06)",
        "card-hover":   "0 4px 24px rgba(0,0,0,0.1), 0 1px 4px rgba(0,0,0,0.06)",
        "card-active":  "0 2px 8px rgba(232,113,90,0.18), 0 0 0 2px rgba(232,113,90,0.25)",
        "input":        "0 1px 2px rgba(0,0,0,0.04)",
        "input-focus":  "0 0 0 3px rgba(232,113,90,0.18)",
        "button":       "0 1px 3px rgba(0,0,0,0.1), 0 2px 8px rgba(232,113,90,0.2)",
        "button-sage":  "0 1px 3px rgba(0,0,0,0.1), 0 2px 8px rgba(107,144,128,0.2)",
        "nav":          "0 1px 0 rgba(0,0,0,0.06)",
        "toast":        "0 4px 24px rgba(0,0,0,0.1), 0 1px 4px rgba(0,0,0,0.06)",
        "modal":        "0 24px 80px rgba(0,0,0,0.14), 0 4px 16px rgba(0,0,0,0.08)",

        // Keep legacy names so nothing breaks
        "glow-primary":  "0 2px 16px rgba(232,113,90,0.25)",
        "glow-accent":   "0 2px 16px rgba(107,144,128,0.25)",
        "glow-energy":   "0 2px 16px rgba(212,146,74,0.25)",
        "glow-success":  "0 2px 12px rgba(76,175,132,0.25)",
        "glow-sm":       "0 2px 8px rgba(232,113,90,0.15)",
        "glass":         "0 4px 16px rgba(0,0,0,0.06)",
        "glass-hover":   "0 8px 32px rgba(0,0,0,0.1)",
        "card-dark":     "0 4px 16px rgba(0,0,0,0.06)",
      },
      borderRadius: {
        "2xl": "1rem",
        "3xl": "1.5rem",
        "4xl": "2rem",
      },
    },
  },
  plugins: [],
};
