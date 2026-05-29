import { useEffect, useRef, useState } from "react";
import styled, { keyframes, useTheme } from "styled-components";

const drop = keyframes`
  from { opacity: 0; transform: translateY(-6px) scale(0.98); }
  to   { opacity: 1; transform: translateY(0) scale(1); }
`;

const Root = styled.div`
  position: relative;
  user-select: none;
`;

const Trigger = styled.button`
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 224px;
  padding: 9px 12px;
  cursor: pointer;
  background: ${({ theme }) => theme.colors.card};
  border: 1px solid ${({ $open, theme, $color }) => ($open ? $color : theme.colors.border)};
  border-radius: ${({ theme }) => theme.radius.md};
  color: ${({ theme }) => theme.colors.text};
  transition: border-color 0.18s ease, background 0.18s ease;

  &:hover { background: ${({ theme }) => theme.colors.cardHover}; }
  &:focus-visible { outline: 2px solid ${({ $color }) => $color}; outline-offset: 2px; }
`;

const Swatch = styled.span`
  width: 9px;
  height: 9px;
  border-radius: 50%;
  flex: none;
  background: ${({ $color }) => $color};
  box-shadow: 0 0 10px ${({ $color }) => `${$color}aa`};
`;

const TriggerText = styled.span`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  line-height: 1.15;
  flex: 1;
`;

const Eyebrow = styled.span`
  font-family: ${({ theme }) => theme.font.mono};
  font-size: 10px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.colors.textFaint};
`;

const Current = styled.span`
  font-size: 14px;
  font-weight: 500;
`;

const Chevron = styled.span`
  color: ${({ theme }) => theme.colors.textDim};
  transition: transform 0.2s ease;
  transform: rotate(${({ $open }) => ($open ? "180deg" : "0deg")});
  font-size: 11px;
`;

const Menu = styled.ul`
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  left: 0;
  margin: 0;
  padding: 6px;
  list-style: none;
  z-index: 40;
  background: ${({ theme }) => theme.colors.panel};
  border: 1px solid ${({ theme }) => theme.colors.borderStrong};
  border-radius: ${({ theme }) => theme.radius.md};
  box-shadow: 0 18px 48px -12px rgba(0, 0, 0, 0.7);
  animation: ${drop} 0.16s ease;
`;

const Item = styled.li`
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 9px 10px;
  border-radius: ${({ theme }) => theme.radius.sm};
  cursor: pointer;
  background: ${({ $active, theme }) => ($active ? theme.colors.cardHover : "transparent")};
  transition: background 0.12s ease;

  &:hover { background: ${({ theme }) => theme.colors.cardHover}; }
`;

const ItemText = styled.span`
  display: flex;
  flex-direction: column;
  line-height: 1.2;
  flex: 1;
`;

const ItemLabel = styled.span`
  font-size: 14px;
  font-weight: 500;
  color: ${({ theme }) => theme.colors.text};
`;

const ItemHint = styled.span`
  font-size: 11.5px;
  color: ${({ theme }) => theme.colors.textFaint};
`;

const Check = styled.span`
  color: ${({ $color }) => $color};
  font-size: 13px;
  opacity: ${({ $active }) => ($active ? 1 : 0)};
`;

export default function EnvironmentSwitcher({ environments, value, onChange }) {
  const theme = useTheme();
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);

  const current = environments.find((e) => e.id === value) ?? environments[0];
  const currentColor = theme.env[current.id] ?? theme.colors.accent;

  // Close on outside click and on Escape.
  useEffect(() => {
    if (!open) return;
    const onClick = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const select = (id) => {
    onChange(id);
    setOpen(false);
  };

  return (
    <Root ref={rootRef}>
      <Trigger
        type="button"
        $open={open}
        $color={currentColor}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <Swatch $color={currentColor} />
        <TriggerText>
          <Eyebrow>Environment</Eyebrow>
          <Current>{current.label}</Current>
        </TriggerText>
        <Chevron $open={open}>▾</Chevron>
      </Trigger>

      {open && (
        <Menu role="listbox" aria-label="Select environment">
          {environments.map((env) => {
            const color = theme.env[env.id] ?? theme.colors.accent;
            const active = env.id === value;
            return (
              <Item
                key={env.id}
                role="option"
                aria-selected={active}
                $active={active}
                onClick={() => select(env.id)}
              >
                <Swatch $color={color} />
                <ItemText>
                  <ItemLabel>{env.label}</ItemLabel>
                  <ItemHint>{env.hint}</ItemHint>
                </ItemText>
                <Check $color={color} $active={active}>
                  ●
                </Check>
              </Item>
            );
          })}
        </Menu>
      )}
    </Root>
  );
}
