import { createGlobalStyle } from "styled-components";

export const GlobalStyle = createGlobalStyle`
  *, *::before, *::after { box-sizing: border-box; }

  html, body, #root { height: 100%; }

  body {
    margin: 0;
    font-family: ${({ theme }) => theme.font.body};
    color: ${({ theme }) => theme.colors.text};
    background-color: ${({ theme }) => theme.colors.bg};
    /* Layered atmosphere: a soft top glow + faint grid, not a flat fill. */
    background-image:
      radial-gradient(900px 480px at 78% -8%, rgba(232,195,107,0.10), transparent 60%),
      radial-gradient(700px 420px at 12% 0%, rgba(91,157,255,0.07), transparent 55%),
      linear-gradient(${({ theme }) => theme.colors.border} 1px, transparent 1px),
      linear-gradient(90deg, ${({ theme }) => theme.colors.border} 1px, transparent 1px);
    background-size: auto, auto, 46px 46px, 46px 46px;
    background-position: 0 0, 0 0, -1px -1px, -1px -1px;
    -webkit-font-smoothing: antialiased;
    text-rendering: optimizeLegibility;
  }

  /* The grid lines should be very faint — dial them back via an overlay mask. */
  body::before {
    content: "";
    position: fixed;
    inset: 0;
    background: ${({ theme }) => theme.colors.bg};
    opacity: 0.78;
    z-index: -1;
    pointer-events: none;
  }

  button { font-family: inherit; }

  ::selection {
    background: ${({ theme }) => theme.colors.accent};
    color: #14110a;
  }

  ::-webkit-scrollbar { width: 11px; height: 11px; }
  ::-webkit-scrollbar-thumb {
    background: ${({ theme }) => theme.colors.border};
    border-radius: 99px;
    border: 3px solid ${({ theme }) => theme.colors.bg};
  }
  ::-webkit-scrollbar-thumb:hover { background: ${({ theme }) => theme.colors.borderStrong}; }
`;
