import styled, { useTheme } from "styled-components";
import EnvironmentSwitcher from "./EnvironmentSwitcher.jsx";

const BackButton = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 6px 14px;
  background: transparent;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radius.sm};
  font-family: ${({ theme }) => theme.font.mono};
  font-size: 12px;
  color: ${({ theme }) => theme.colors.textDim};
  cursor: pointer;
  transition: border-color 0.15s, color 0.15s;

  &:hover {
    border-color: ${({ theme }) => theme.colors.borderStrong};
    color: ${({ theme }) => theme.colors.text};
  }
`;

const AppLabel = styled.span`
  font-family: ${({ theme }) => theme.font.display};
  font-size: 15px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
`;

const EnvPill = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 20px;
  border: 1px solid ${({ $color }) => `${$color}40`};
  background: ${({ $color }) => `${$color}14`};
  font-family: ${({ theme }) => theme.font.mono};
  font-size: 11px;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: ${({ $color }) => $color};
`;

const Dot = styled.span`
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: ${({ $color }) => $color};
  box-shadow: 0 0 6px ${({ $color }) => `${$color}99`};
`;

const Bar = styled.header`
  position: sticky;
  top: 0;
  z-index: 30;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 16px 28px;
  background: ${({ theme }) => `${theme.colors.bg}d9`};
  backdrop-filter: blur(12px);
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
`;

const Brand = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`;

const Mark = styled.span`
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: 9px;
  background: linear-gradient(150deg, ${({ theme }) => theme.colors.accent}, ${({ theme }) => theme.colors.accentDim});
  color: #14110a;
  font-family: ${({ theme }) => theme.font.display};
  font-weight: 800;
  font-size: 17px;
`;

const Word = styled.span`
  font-family: ${({ theme }) => theme.font.display};
  font-size: 17px;
  font-weight: 600;
  letter-spacing: -0.01em;
  color: ${({ theme }) => theme.colors.text};
`;

const Right = styled.div`
  display: flex;
  align-items: center;
  gap: 14px;
`;

const Avatar = styled.span`
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: ${({ theme }) => theme.colors.card};
  border: 1px solid ${({ theme }) => theme.colors.border};
  font-family: ${({ theme }) => theme.font.mono};
  font-size: 12px;
  color: ${({ theme }) => theme.colors.textDim};
`;

const JiraSettingsBtn = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  background: transparent;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radius.sm};
  font-family: ${({ theme }) => theme.font.mono};
  font-size: 11.5px;
  color: ${({ theme }) => theme.colors.textDim};
  cursor: pointer;
  transition: border-color 0.15s, color 0.15s;
  &:hover {
    border-color: ${({ theme }) => theme.colors.borderStrong};
    color: ${({ theme }) => theme.colors.text};
  }
`;

export default function TopBar({ environments, envId, onEnvChange, selectedApp, onBack, onOpenJiraSettings }) {
  const theme = useTheme();
  const currentEnv = environments.find((e) => e.id === envId);
  const envColor = theme.env[envId] ?? theme.colors.accent;

  return (
    <Bar>
      <Brand>
        <Mark>A</Mark>
        <Word>Acme Console</Word>
        {selectedApp && (
          <>
            <Word style={{ opacity: 0.3, fontWeight: 400 }}>/</Word>
            <AppLabel>{selectedApp.name}</AppLabel>
          </>
        )}
      </Brand>
      <Right>
        {selectedApp ? (
          <>
            <EnvPill $color={envColor}>
              <Dot $color={envColor} />
              {currentEnv?.short ?? envId}
            </EnvPill>
            <BackButton onClick={onBack}>← Dashboard</BackButton>
          </>
        ) : (
          <>
            <EnvironmentSwitcher environments={environments} value={envId} onChange={onEnvChange} />
            <JiraSettingsBtn onClick={onOpenJiraSettings} title="Configure Jira integration">
              ⚙ Jira
            </JiraSettingsBtn>
          </>
        )}
        <Avatar title="Jordan Reyes">JR</Avatar>
      </Right>
    </Bar>
  );
}
