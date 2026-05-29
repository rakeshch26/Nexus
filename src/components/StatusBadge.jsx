import styled, { keyframes, css, useTheme } from "styled-components";

const STATUS_LABEL = {
  healthy: "Healthy",
  degraded: "Degraded",
  down: "Down",
  deploying: "Deploying",
};

const pulse = keyframes`
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.35; transform: scale(0.7); }
`;

const Wrap = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 4px 10px 4px 8px;
  border-radius: 999px;
  font-family: ${({ theme }) => theme.font.mono};
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.03em;
  color: ${({ $color }) => $color};
  background: ${({ $color }) => `${$color}14`};
  border: 1px solid ${({ $color }) => `${$color}33`};
  white-space: nowrap;
`;

const Dot = styled.span`
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: ${({ $color }) => $color};
  box-shadow: 0 0 8px ${({ $color }) => `${$color}cc`};
  ${({ $animate }) =>
    $animate &&
    css`
      animation: ${pulse} 1.1s ease-in-out infinite;
    `}
`;

export default function StatusBadge({ status }) {
  const theme = useTheme();
  const color = theme.status[status] ?? theme.colors.textDim;
  return (
    <Wrap $color={color}>
      <Dot $color={color} $animate={status === "deploying" || status === "down"} />
      {STATUS_LABEL[status] ?? status}
    </Wrap>
  );
}
