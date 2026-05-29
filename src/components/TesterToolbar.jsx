import styled, { keyframes, useTheme } from "styled-components";
import StatusBadge from "./StatusBadge.jsx";

const Bar = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  height: 52px;
  padding: 0 20px;
  background: ${({ theme }) => theme.colors.card};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  flex: none;
`;

const Left = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
`;

const Right = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const MetaGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
`;

const MetaLabel = styled.span`
  font-family: ${({ theme }) => theme.font.mono};
  font-size: 10px;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.colors.textFaint};
`;

const MetaValue = styled.span`
  font-family: ${({ theme }) => theme.font.mono};
  font-size: 12px;
  color: ${({ theme }) => theme.colors.text};
`;

const Divider = styled.span`
  width: 1px;
  height: 20px;
  background: ${({ theme }) => theme.colors.border};
`;

const ActionButton = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 12px;
  background: ${({ $active, $danger }) =>
    $danger && $active ? "#FF5C6C14" : "transparent"};
  border: 1px solid ${({ $active, $danger, theme }) =>
    $danger && $active ? "#FF5C6C" : theme.colors.border};
  border-radius: ${({ theme }) => theme.radius.sm};
  font-family: ${({ theme }) => theme.font.mono};
  font-size: 11.5px;
  color: ${({ $active, $danger, theme }) =>
    $danger && $active ? "#FF5C6C" : theme.colors.textDim};
  cursor: pointer;
  transition: border-color 0.15s, color 0.15s, background 0.15s;
  white-space: nowrap;

  &:hover {
    border-color: ${({ $danger, $active, theme }) =>
      $danger && $active ? "#FF5C6C" : theme.colors.borderStrong};
    color: ${({ $danger, $active, theme }) =>
      $danger && $active ? "#FF5C6C" : theme.colors.text};
  }
`;

const OpenLink = styled.a`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 12px;
  background: transparent;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radius.sm};
  font-family: ${({ theme }) => theme.font.mono};
  font-size: 11.5px;
  color: ${({ theme }) => theme.colors.textDim};
  text-decoration: none;
  cursor: pointer;
  transition: border-color 0.15s, color 0.15s;

  &:hover {
    border-color: ${({ theme }) => theme.colors.borderStrong};
    color: ${({ theme }) => theme.colors.text};
  }
`;

const pulse = keyframes`
  0%, 100% { opacity: 1; transform: scale(1); }
  50%       { opacity: 0.5; transform: scale(0.75); }
`;

const RecDot = styled.span`
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #FF5C6C;
  animation: ${pulse} 1s ease-in-out infinite;
`;

const Timer = styled.span`
  font-variant-numeric: tabular-nums;
`;

function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = String(seconds % 60).padStart(2, "0");
  return `${m}:${s}`;
}

export default function TesterToolbar({
  snap,
  appUrl,
  isRecording,
  recordingSeconds,
  onScreenshot,
  onRecordToggle,
  onReload,
  onCreateStory,
}) {
  return (
    <Bar>
      <Left>
        <StatusBadge status={snap.status} />
        <Divider />
        <MetaGroup>
          <MetaLabel>Ver</MetaLabel>
          <MetaValue>{snap.version}</MetaValue>
        </MetaGroup>
        <Divider />
        <MetaGroup>
          <MetaLabel>Region</MetaLabel>
          <MetaValue>{snap.region}</MetaValue>
        </MetaGroup>
        <Divider />
        <MetaGroup>
          <MetaLabel>Deployed</MetaLabel>
          <MetaValue>{snap.deployedAt}</MetaValue>
        </MetaGroup>
      </Left>

      <Right>
        <ActionButton onClick={onCreateStory} title="Create a Jira story for this defect">
          ⬡ Report Bug
        </ActionButton>

        <ActionButton onClick={onScreenshot} title="Take a screenshot">
          ⬡ Screenshot
        </ActionButton>

        <ActionButton
          $active={isRecording}
          $danger
          onClick={onRecordToggle}
          title={isRecording ? "Stop recording" : "Start screen recording"}
        >
          {isRecording ? (
            <>
              <RecDot />
              Stop <Timer>{formatTime(recordingSeconds)}</Timer>
            </>
          ) : (
            "● Record"
          )}
        </ActionButton>

        <Divider />

        <ActionButton onClick={onReload} title="Reload the application">
          ↺ Reload
        </ActionButton>

        <OpenLink href={appUrl} target="_blank" rel="noreferrer" title="Open in new tab">
          Open ↗
        </OpenLink>
      </Right>
    </Bar>
  );
}
