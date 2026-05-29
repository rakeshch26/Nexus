import { useEffect, useRef, useState } from "react";
import styled, { keyframes } from "styled-components";
import { getJiraConfig, saveJiraConfig } from "../api/jira.js";

// ─── Animation ────────────────────────────────────────────────────────────────

const fadeIn = keyframes`from { opacity: 0; } to { opacity: 1; }`;
const slideUp = keyframes`from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: translateY(0); }`;

// ─── Shell ────────────────────────────────────────────────────────────────────

const Backdrop = styled.div`
  position: fixed;
  inset: 0;
  z-index: 10000;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.72);
  backdrop-filter: blur(4px);
  animation: ${fadeIn} 0.15s ease;
`;

const Card = styled.div`
  width: min(520px, calc(100vw - 40px));
  max-height: calc(100vh - 80px);
  overflow-y: auto;
  background: ${({ theme }) => theme.colors.card};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radius.lg};
  animation: ${slideUp} 0.18s ease;
`;

const Header = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 18px 22px 14px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
`;

const TitleGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 3px;
`;

const Title = styled.h2`
  margin: 0;
  font-family: ${({ theme }) => theme.font.display};
  font-size: 16px;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.text};
`;

const Subtitle = styled.p`
  margin: 0;
  font-family: ${({ theme }) => theme.font.mono};
  font-size: 11px;
  color: ${({ theme }) => theme.colors.textFaint};
`;

const CloseBtn = styled.button`
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  background: transparent;
  border: none;
  border-radius: ${({ theme }) => theme.radius.sm};
  font-size: 18px;
  color: ${({ theme }) => theme.colors.textDim};
  cursor: pointer;
  line-height: 1;
  transition: color 0.12s, background 0.12s;
  &:hover { background: ${({ theme }) => theme.colors.bg}; color: ${({ theme }) => theme.colors.text}; }
`;

const Body = styled.div`
  padding: 22px;
  display: flex;
  flex-direction: column;
  gap: 20px;
`;

// ─── Section ──────────────────────────────────────────────────────────────────

const Section = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const SectionTitle = styled.p`
  margin: 0;
  font-family: ${({ theme }) => theme.font.mono};
  font-size: 10px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.colors.textFaint};
  padding-bottom: 8px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
`;

const Divider = styled.hr`
  margin: 0;
  border: none;
  border-top: 1px solid ${({ theme }) => theme.colors.border};
`;

// ─── Form fields ──────────────────────────────────────────────────────────────

const Field = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

const Label = styled.label`
  font-family: ${({ theme }) => theme.font.mono};
  font-size: 10.5px;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.colors.textFaint};
`;

const Row = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
`;

const Input = styled.input`
  width: 100%;
  box-sizing: border-box;
  padding: 8px 12px;
  background: transparent;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 6px;
  font-family: ${({ theme }) => theme.font.mono};
  font-size: 13px;
  color: ${({ theme }) => theme.colors.text};
  outline: none;
  transition: border-color 0.15s;
  &:focus { border-color: ${({ theme }) => theme.colors.accent}; }
  &::placeholder { color: ${({ theme }) => theme.colors.textFaint}; }
`;

const HelpText = styled.p`
  margin: 0;
  font-family: ${({ theme }) => theme.font.mono};
  font-size: 11px;
  line-height: 1.55;
  color: ${({ theme }) => theme.colors.textFaint};
`;

// ─── Project keys ─────────────────────────────────────────────────────────────

const KeyList = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  min-height: 36px;
`;

const KeyChip = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px 4px 12px;
  background: ${({ theme }) => theme.colors.bg};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 20px;
  font-family: ${({ theme }) => theme.font.mono};
  font-size: 12px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  letter-spacing: 0.05em;
`;

const RemoveKey = styled.button`
  display: grid;
  place-items: center;
  width: 16px;
  height: 16px;
  background: transparent;
  border: none;
  border-radius: 50%;
  font-size: 13px;
  line-height: 1;
  color: ${({ theme }) => theme.colors.textFaint};
  cursor: pointer;
  padding: 0;
  transition: color 0.12s;
  &:hover { color: ${({ theme }) => theme.status?.down ?? "#FF5C6C"}; }
`;

const EmptyKeys = styled.p`
  margin: 0;
  font-family: ${({ theme }) => theme.font.mono};
  font-size: 12px;
  color: ${({ theme }) => theme.colors.textFaint};
  align-self: center;
`;

const AddKeyRow = styled.div`
  display: flex;
  gap: 8px;
`;

const AddKeyInput = styled(Input)`
  flex: 1;
  text-transform: uppercase;
  &::placeholder { text-transform: none; }
`;

const AddKeyBtn = styled.button`
  padding: 8px 16px;
  background: transparent;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 6px;
  font-family: ${({ theme }) => theme.font.mono};
  font-size: 12px;
  color: ${({ theme }) => theme.colors.textDim};
  cursor: pointer;
  white-space: nowrap;
  transition: border-color 0.15s, color 0.15s;
  &:hover:not(:disabled) { border-color: ${({ theme }) => theme.colors.borderStrong}; color: ${({ theme }) => theme.colors.text}; }
  &:disabled { opacity: 0.4; cursor: not-allowed; }
`;

// ─── Footer ───────────────────────────────────────────────────────────────────

const Footer = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 14px 22px 18px;
  border-top: 1px solid ${({ theme }) => theme.colors.border};
`;

const SavedMsg = styled.span`
  font-family: ${({ theme }) => theme.font.mono};
  font-size: 11px;
  color: ${({ theme }) => theme.status?.healthy ?? "#4ADE80"};
`;

const Buttons = styled.div`
  display: flex;
  gap: 10px;
  margin-left: auto;
`;

const CancelBtn = styled.button`
  padding: 7px 16px;
  background: transparent;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radius.sm};
  font-family: ${({ theme }) => theme.font.mono};
  font-size: 12px;
  color: ${({ theme }) => theme.colors.textDim};
  cursor: pointer;
  transition: border-color 0.15s, color 0.15s;
  &:hover { border-color: ${({ theme }) => theme.colors.borderStrong}; color: ${({ theme }) => theme.colors.text}; }
`;

const SaveBtn = styled.button`
  padding: 7px 18px;
  background: ${({ theme }) => theme.colors.accent};
  border: 1px solid ${({ theme }) => theme.colors.accent};
  border-radius: ${({ theme }) => theme.radius.sm};
  font-family: ${({ theme }) => theme.font.mono};
  font-size: 12px;
  font-weight: 600;
  color: #14110a;
  cursor: pointer;
  transition: opacity 0.15s;
  &:hover { opacity: 0.85; }
`;

// ─── Component ────────────────────────────────────────────────────────────────

export default function JiraSettingsModal({ onClose }) {
  const [config, setConfig] = useState(getJiraConfig);
  const [newKey, setNewKey] = useState("");
  const [saved, setSaved] = useState(false);
  const domainRef = useRef(null);

  useEffect(() => { domainRef.current?.focus(); }, []);

  useEffect(() => {
    const handler = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  function set(field, value) {
    setConfig((c) => ({ ...c, [field]: value }));
    setSaved(false);
  }

  function addKey() {
    const key = newKey.trim().toUpperCase();
    if (!key || config.projectKeys.includes(key)) return;
    set("projectKeys", [...config.projectKeys, key]);
    setNewKey("");
  }

  function removeKey(key) {
    set("projectKeys", config.projectKeys.filter((k) => k !== key));
  }

  function handleSave() {
    saveJiraConfig(config);
    setSaved(true);
  }

  return (
    <Backdrop onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <Card>
        <Header>
          <TitleGroup>
            <Title>Jira Settings</Title>
            <Subtitle>Configure once — used across all apps when reporting bugs</Subtitle>
          </TitleGroup>
          <CloseBtn onClick={onClose} title="Close (Esc)">×</CloseBtn>
        </Header>

        <Body>
          {/* Connection */}
          <Section>
            <SectionTitle>Connection</SectionTitle>

            <Field>
              <Label>Domain</Label>
              <Input
                ref={domainRef}
                placeholder="mycompany.atlassian.net"
                value={config.domain}
                onChange={(e) => set("domain", e.target.value)}
              />
              <HelpText>Your Atlassian subdomain — no https:// prefix needed.</HelpText>
            </Field>

            <Row>
              <Field>
                <Label>Email</Label>
                <Input
                  type="email"
                  placeholder="you@company.com"
                  value={config.email}
                  onChange={(e) => set("email", e.target.value)}
                />
              </Field>
              <Field>
                <Label>API Token</Label>
                <Input
                  type="password"
                  placeholder="••••••••••••••••••••••"
                  value={config.apiToken}
                  onChange={(e) => set("apiToken", e.target.value)}
                />
              </Field>
            </Row>

            <HelpText>
              Generate an API token at{" "}
              <strong style={{ color: "inherit" }}>id.atlassian.com → Security → API tokens</strong>.
            </HelpText>
          </Section>

          <Divider />

          {/* Project keys */}
          <Section>
            <SectionTitle>Project Keys</SectionTitle>

            <KeyList>
              {config.projectKeys.length === 0 && (
                <EmptyKeys>No project keys added yet</EmptyKeys>
              )}
              {config.projectKeys.map((key) => (
                <KeyChip key={key}>
                  {key}
                  <RemoveKey onClick={() => removeKey(key)} title={`Remove ${key}`}>×</RemoveKey>
                </KeyChip>
              ))}
            </KeyList>

            <AddKeyRow>
              <AddKeyInput
                placeholder="e.g. PROJ"
                value={newKey}
                onChange={(e) => setNewKey(e.target.value.toUpperCase())}
                onKeyDown={(e) => { if (e.key === "Enter") addKey(); }}
                maxLength={20}
              />
              <AddKeyBtn onClick={addKey} disabled={!newKey.trim()}>
                + Add Key
              </AddKeyBtn>
            </AddKeyRow>

            <HelpText>
              Add the Jira project keys you file bugs against (e.g. PROJ, BACKEND).
              You'll pick which one to use when creating a story.
            </HelpText>
          </Section>
        </Body>

        <Footer>
          {saved && <SavedMsg>✓ Settings saved</SavedMsg>}
          <Buttons>
            <CancelBtn onClick={onClose}>Cancel</CancelBtn>
            <SaveBtn onClick={handleSave}>Save Settings</SaveBtn>
          </Buttons>
        </Footer>
      </Card>
    </Backdrop>
  );
}
