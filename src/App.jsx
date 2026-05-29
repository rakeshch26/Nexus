import { useEffect, useMemo, useState } from "react";
import styled, { ThemeProvider, useTheme } from "styled-components";
import { theme } from "./theme.js";
import { GlobalStyle } from "./GlobalStyle.js";
import { environments } from "./data/applications.js";
import { fetchApplications } from "./api/applications.js";
import TopBar from "./components/TopBar.jsx";
import ApplicationGrid from "./components/ApplicationGrid.jsx";
import AppViewer from "./components/AppViewer.jsx";
import JiraSettingsModal from "./components/JiraSettingsModal.jsx";

const Page = styled.div`
  min-height: 100%;
  display: flex;
  flex-direction: column;
`;

const Main = styled.main`
  width: 100%;
  max-width: ${({ theme }) => theme.maxWidth};
  margin: 0 auto;
  padding: 40px 28px 72px;
`;

const Hero = styled.section`
  margin-bottom: 30px;
`;

const Eyebrow = styled.p`
  margin: 0 0 10px;
  display: inline-flex;
  align-items: center;
  gap: 9px;
  font-family: ${({ theme }) => theme.font.mono};
  font-size: 11px;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: ${({ $color }) => $color};
`;

const Pill = styled.span`
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: ${({ $color }) => $color};
  box-shadow: 0 0 9px ${({ $color }) => `${$color}aa`};
`;

const Title = styled.h1`
  margin: 0;
  font-family: ${({ theme }) => theme.font.display};
  font-size: clamp(30px, 5vw, 46px);
  font-weight: 800;
  line-height: 1.04;
  letter-spacing: -0.025em;
  color: ${({ theme }) => theme.colors.text};
`;

const Lead = styled.p`
  margin: 14px 0 0;
  max-width: 56ch;
  font-size: 15px;
  line-height: 1.55;
  color: ${({ theme }) => theme.colors.textDim};
`;

const Stats = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 26px;
  margin-top: 26px;
  padding: 18px 22px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radius.lg};
  background: ${({ theme }) => `${theme.colors.card}b0`};
`;

const Stat = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const StatNum = styled.span`
  font-family: ${({ theme }) => theme.font.display};
  font-size: 24px;
  font-weight: 700;
  color: ${({ $color, theme }) => $color ?? theme.colors.text};
`;

const StatLabel = styled.span`
  font-family: ${({ theme }) => theme.font.mono};
  font-size: 10.5px;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.colors.textFaint};
`;

const Divider = styled.span`
  width: 1px;
  align-self: stretch;
  background: ${({ theme }) => theme.colors.border};
`;

const Notice = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 48px 0;
  font-family: ${({ theme }) => theme.font.mono};
  font-size: 13px;
  color: ${({ $error, theme }) => $error ? theme.status.down : theme.colors.textFaint};
`;

const Spinner = styled.span`
  width: 16px;
  height: 16px;
  border: 2px solid ${({ theme }) => theme.colors.border};
  border-top-color: ${({ theme }) => theme.colors.accent};
  border-radius: 50%;
  animation: spin 0.7s linear infinite;

  @keyframes spin { to { transform: rotate(360deg); } }
`;

function Dashboard() {
  const t = useTheme();
  const [envId, setEnvId] = useState("production");
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedApp, setSelectedApp] = useState(null);
  const [jiraSettingsOpen, setJiraSettingsOpen] = useState(false);

  useEffect(() => {
    setLoading(true);
    setError(null);
    fetchApplications()
      .then(setApplications)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const current = environments.find((e) => e.id === envId);
  const envColor = t.env[envId];

  const summary = useMemo(() => {
    const snaps = applications.map((a) => a.environments[envId]);
    return {
      total: snaps.length,
      healthy: snaps.filter((s) => s.status === "healthy").length,
      attention: snaps.filter((s) => s.status === "degraded" || s.status === "down").length,
    };
  }, [applications, envId]);

  return (
    <Page>
      <TopBar
        environments={environments}
        envId={envId}
        onEnvChange={setEnvId}
        selectedApp={selectedApp}
        onBack={() => setSelectedApp(null)}
        onOpenJiraSettings={() => setJiraSettingsOpen(true)}
      />
      {selectedApp && <AppViewer app={selectedApp} envId={envId} />}
      <Main style={selectedApp ? { display: "none" } : undefined}>
        <Hero>
          <Eyebrow $color={envColor}>
            <Pill $color={envColor} />
            {current.label} · {current.hint}
          </Eyebrow>
          <Title>Your applications</Title>
          <Lead>
            Every service you own, in one place. Use the environment switcher to move
            between development, staging and production — status, version and endpoints
            update for the environment you select.
          </Lead>

          <Stats>
            <Stat>
              <StatNum>{summary.total}</StatNum>
              <StatLabel>Applications</StatLabel>
            </Stat>
            <Divider />
            <Stat>
              <StatNum $color={t.status.healthy}>{summary.healthy}</StatNum>
              <StatLabel>Healthy</StatLabel>
            </Stat>
            <Divider />
            <Stat>
              <StatNum $color={summary.attention ? t.status.degraded : t.colors.textDim}>
                {summary.attention}
              </StatNum>
              <StatLabel>Need attention</StatLabel>
            </Stat>
          </Stats>
        </Hero>

        {loading && (
          <Notice>
            <Spinner />
            Loading applications…
          </Notice>
        )}
        {!loading && error && (
          <Notice $error>⚠ {error}</Notice>
        )}
        {!loading && !error && (
          <ApplicationGrid applications={applications} envId={envId} onSelectApp={setSelectedApp} />
        )}
      </Main>

      {jiraSettingsOpen && (
        <JiraSettingsModal onClose={() => setJiraSettingsOpen(false)} />
      )}
    </Page>
  );
}

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <GlobalStyle />
      <Dashboard />
    </ThemeProvider>
  );
}
