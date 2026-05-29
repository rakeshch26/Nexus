import { useEffect, useRef, useState } from "react";
import styled, { keyframes } from "styled-components";
import { createJiraStory, getJiraConfig, isJiraConfigured, uploadAttachment } from "../api/jira.js";

// ─── Animations ───────────────────────────────────────────────────────────────

const fadeIn = keyframes`from { opacity: 0; } to { opacity: 1; }`;
const slideUp = keyframes`from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); }`;
const spin = keyframes`to { transform: rotate(360deg); }`;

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
  width: min(560px, calc(100vw - 40px));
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

const Title = styled.h2`
  margin: 0;
  font-family: ${({ theme }) => theme.font.display};
  font-size: 16px;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.text};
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
  padding: 20px 22px;
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

// ─── Context banner ───────────────────────────────────────────────────────────

const ContextBanner = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 10px 14px;
  background: ${({ theme }) => theme.colors.bg};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radius.sm};
`;

const Tag = styled.span`
  font-family: ${({ theme }) => theme.font.mono};
  font-size: 11px;
  color: ${({ theme }) => theme.colors.textDim};
  span { color: ${({ theme }) => theme.colors.text}; }
`;

// ─── Not-configured notice ────────────────────────────────────────────────────

const NoticeBox = styled.div`
  padding: 14px 16px;
  background: ${({ theme }) => theme.colors.bg};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radius.sm};
  font-family: ${({ theme }) => theme.font.mono};
  font-size: 12px;
  line-height: 1.6;
  color: ${({ theme }) => theme.colors.textDim};
  strong { color: ${({ theme }) => theme.colors.text}; }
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

const inputBase = `
  width: 100%;
  box-sizing: border-box;
  padding: 8px 12px;
  background: transparent;
  border-radius: 6px;
  font-size: 13.5px;
  outline: none;
  transition: border-color 0.15s;
`;

const Input = styled.input`
  ${inputBase}
  border: 1px solid ${({ theme }) => theme.colors.border};
  color: ${({ theme }) => theme.colors.text};
  font-family: ${({ theme }) => theme.font.mono};
  &:focus { border-color: ${({ theme }) => theme.colors.accent}; }
  &::placeholder { color: ${({ theme }) => theme.colors.textFaint}; }
`;

const Textarea = styled.textarea`
  ${inputBase}
  border: 1px solid ${({ theme }) => theme.colors.border};
  color: ${({ theme }) => theme.colors.text};
  font-family: ${({ theme }) => theme.font.mono};
  resize: vertical;
  min-height: 100px;
  line-height: 1.5;
  &:focus { border-color: ${({ theme }) => theme.colors.accent}; }
  &::placeholder { color: ${({ theme }) => theme.colors.textFaint}; }
`;

const Row = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 12px;
`;

const Select = styled.select`
  ${inputBase}
  border: 1px solid ${({ theme }) => theme.colors.border};
  color: ${({ theme }) => theme.colors.text};
  background: ${({ theme }) => theme.colors.card};
  font-family: ${({ theme }) => theme.font.mono};
  cursor: pointer;
  -webkit-appearance: none;
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%239AA0AD' d='M6 8L1 3h10z'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 10px center;
  padding-right: 30px;
  &:focus { border-color: ${({ theme }) => theme.colors.accent}; }
`;

// ─── Attachment zone ──────────────────────────────────────────────────────────

const DropZone = styled.div`
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 72px;
  padding: 14px;
  border: 1px dashed ${({ $over, theme }) => $over ? theme.colors.accent : theme.colors.border};
  border-radius: ${({ theme }) => theme.radius.sm};
  background: ${({ $over, theme }) => $over ? `${theme.colors.accent}0d` : theme.colors.bg};
  cursor: pointer;
  transition: border-color 0.15s, background 0.15s;
  &:hover { border-color: ${({ theme }) => theme.colors.borderStrong}; }
`;

const DropLabel = styled.span`
  font-family: ${({ theme }) => theme.font.mono};
  font-size: 12px;
  color: ${({ theme }) => theme.colors.textDim};
  pointer-events: none;
  text-align: center;
`;

const DropSub = styled.span`
  font-family: ${({ theme }) => theme.font.mono};
  font-size: 10.5px;
  color: ${({ theme }) => theme.colors.textFaint};
  pointer-events: none;
`;

const HiddenInput = styled.input`
  position: absolute;
  inset: 0;
  opacity: 0;
  cursor: pointer;
  width: 100%;
  height: 100%;
`;

// ─── Attachment preview ───────────────────────────────────────────────────────

const PreviewRow = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  background: ${({ theme }) => theme.colors.bg};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radius.sm};
`;

const Thumb = styled.img`
  width: 48px;
  height: 48px;
  object-fit: cover;
  border-radius: 4px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  flex-shrink: 0;
`;

const PreviewMeta = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
`;

const FileName = styled.span`
  font-family: ${({ theme }) => theme.font.mono};
  font-size: 12px;
  color: ${({ theme }) => theme.colors.text};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const FileSize = styled.span`
  font-family: ${({ theme }) => theme.font.mono};
  font-size: 10.5px;
  color: ${({ theme }) => theme.colors.textFaint};
`;

const RemoveBtn = styled.button`
  flex-shrink: 0;
  display: grid;
  place-items: center;
  width: 24px;
  height: 24px;
  background: transparent;
  border: none;
  border-radius: 50%;
  font-size: 15px;
  color: ${({ theme }) => theme.colors.textFaint};
  cursor: pointer;
  line-height: 1;
  transition: color 0.12s;
  &:hover { color: ${({ theme }) => theme.status?.down ?? "#FF5C6C"}; }
`;

// ─── Status messages ──────────────────────────────────────────────────────────

const StatusMsg = styled.div`
  padding: 10px 14px;
  border-radius: ${({ theme }) => theme.radius.sm};
  font-family: ${({ theme }) => theme.font.mono};
  font-size: 12px;
  line-height: 1.6;
  ${({ $success, theme }) =>
    $success
      ? `background: ${theme.status.healthy}18; border: 1px solid ${theme.status.healthy}44; color: ${theme.status.healthy};`
      : `background: ${theme.status.down}18; border: 1px solid ${theme.status.down}44; color: ${theme.status.down};`}
`;

const JiraLink = styled.a`
  color: inherit;
  font-weight: 600;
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

const PhaseLabel = styled.span`
  font-family: ${({ theme }) => theme.font.mono};
  font-size: 11px;
  color: ${({ theme }) => theme.colors.textFaint};
  display: flex;
  align-items: center;
  gap: 7px;
`;

const Spinner = styled.span`
  display: inline-block;
  width: 12px;
  height: 12px;
  border: 2px solid ${({ theme }) => theme.colors.border};
  border-top-color: ${({ theme }) => theme.colors.accent};
  border-radius: 50%;
  animation: ${spin} 0.65s linear infinite;
  flex-shrink: 0;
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

const SubmitBtn = styled.button`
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
  &:disabled { opacity: 0.45; cursor: not-allowed; }
  &:not(:disabled):hover { opacity: 0.85; }
`;

// ─── Helpers ──────────────────────────────────────────────────────────────────

const ISSUE_TYPES = ["Bug", "Story", "Task", "Improvement"];
const PRIORITIES = ["Highest", "High", "Medium", "Low", "Lowest"];

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function buildDefaultDescription(app, snap, envId) {
  return [
    `Application: ${app.name}`,
    `Environment: ${envId}`,
    `Version: ${snap.version}`,
    `Region: ${snap.region}`,
    `Status: ${snap.status}`,
    `URL: https://${snap.url}`,
    "",
    "Steps to reproduce:",
    "1. ",
    "",
    "Expected behaviour:",
    "",
    "Actual behaviour:",
  ].join("\n");
}

// ─── Component ────────────────────────────────────────────────────────────────

// phase: idle | creating | uploading | done | error
export default function JiraModal({ app, snap, envId, onClose }) {
  const config = getJiraConfig();
  const configured = isJiraConfigured(config);

  const [projectKey, setProjectKey] = useState(config.projectKeys[0] ?? "");
  const [summary, setSummary] = useState(`[${app.name}] Defect found in ${envId}`);
  const [description, setDescription] = useState(() => buildDefaultDescription(app, snap, envId));
  const [issueType, setIssueType] = useState("Bug");
  const [priority, setPriority] = useState("Medium");

  const [attachFile, setAttachFile] = useState(null);   // File object
  const [previewUrl, setPreviewUrl] = useState(null);   // object URL for thumbnail
  const [dragOver, setDragOver] = useState(false);

  const [phase, setPhase] = useState("idle");
  const [result, setResult] = useState(null);   // { key, url }
  const [errorMsg, setErrorMsg] = useState(null);

  const summaryRef = useRef(null);
  useEffect(() => { summaryRef.current?.focus(); }, []);

  useEffect(() => {
    const handler = (e) => { if (e.key === "Escape" && phase === "idle") onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose, phase]);

  // Clean up object URL on unmount or file change
  useEffect(() => () => { if (previewUrl) URL.revokeObjectURL(previewUrl); }, [previewUrl]);

  function selectFile(file) {
    if (!file || !file.type.startsWith("image/")) return;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setAttachFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  function clearFile(e) {
    e.stopPropagation();
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setAttachFile(null);
    setPreviewUrl(null);
  }

  function onDrop(e) {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) selectFile(file);
  }

  async function handleSubmit() {
    if (!summary.trim() || !projectKey) return;
    setErrorMsg(null);

    try {
      setPhase("creating");
      const data = await createJiraStory(config, { summary, description, issueType, priority, projectKey });
      const issueUrl = `https://${config.domain}/browse/${data.key}`;

      if (attachFile) {
        setPhase("uploading");
        await uploadAttachment(config, data.key, attachFile);
      }

      setResult({ key: data.key, url: issueUrl });
      setPhase("done");
    } catch (err) {
      setErrorMsg(err.message);
      setPhase("error");
    }
  }

  const busy = phase === "creating" || phase === "uploading";

  return (
    <Backdrop onClick={(e) => { if (e.target === e.currentTarget && !busy) onClose(); }}>
      <Card>
        <Header>
          <Title>Create Jira Story</Title>
          <CloseBtn onClick={onClose} disabled={busy} title="Close (Esc)">×</CloseBtn>
        </Header>

        <Body>
          <ContextBanner>
            <Tag>App <span>{app.name}</span></Tag>
            <Tag>· Env <span>{envId}</span></Tag>
            <Tag>· Ver <span>{snap.version}</span></Tag>
            <Tag>· Status <span>{snap.status}</span></Tag>
          </ContextBanner>

          {!configured && (
            <NoticeBox>
              Jira is not configured yet. Go back to the dashboard and click{" "}
              <strong>⚙ Jira</strong> in the top bar to set up your domain, credentials,
              and project keys.
            </NoticeBox>
          )}

          {phase === "done" && result && (
            <StatusMsg $success>
              ✓ Story{" "}
              <JiraLink href={result.url} target="_blank" rel="noreferrer">
                {result.key}
              </JiraLink>{" "}
              created{attachFile ? " and screenshot attached" : ""} — open in Jira to review.
            </StatusMsg>
          )}

          {phase === "error" && errorMsg && (
            <StatusMsg>{errorMsg}</StatusMsg>
          )}

          {configured && phase !== "done" && (
            <>
              <Field>
                <Label>Summary *</Label>
                <Input
                  ref={summaryRef}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="Short description of the defect"
                  disabled={busy}
                />
              </Field>

              <Field>
                <Label>Description</Label>
                <Textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  disabled={busy}
                />
              </Field>

              <Row>
                <Field>
                  <Label>Project</Label>
                  <Select value={projectKey} onChange={(e) => setProjectKey(e.target.value)} disabled={busy}>
                    {config.projectKeys.map((k) => (
                      <option key={k} value={k}>{k}</option>
                    ))}
                  </Select>
                </Field>
                <Field>
                  <Label>Issue Type</Label>
                  <Select value={issueType} onChange={(e) => setIssueType(e.target.value)} disabled={busy}>
                    {ISSUE_TYPES.map((t) => <option key={t}>{t}</option>)}
                  </Select>
                </Field>
                <Field>
                  <Label>Priority</Label>
                  <Select value={priority} onChange={(e) => setPriority(e.target.value)} disabled={busy}>
                    {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
                  </Select>
                </Field>
              </Row>

              {/* Attachment */}
              <Field>
                <Label>Screenshot (optional)</Label>

                {attachFile && previewUrl ? (
                  <PreviewRow>
                    <Thumb src={previewUrl} alt="preview" />
                    <PreviewMeta>
                      <FileName>{attachFile.name}</FileName>
                      <FileSize>{formatBytes(attachFile.size)}</FileSize>
                    </PreviewMeta>
                    {!busy && (
                      <RemoveBtn onClick={clearFile} title="Remove attachment">×</RemoveBtn>
                    )}
                  </PreviewRow>
                ) : (
                  <DropZone
                    $over={dragOver}
                    onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                    onDragLeave={() => setDragOver(false)}
                    onDrop={onDrop}
                  >
                    <HiddenInput
                      type="file"
                      accept="image/*"
                      onChange={(e) => selectFile(e.target.files?.[0])}
                      disabled={busy}
                    />
                    <DropLabel>Drag an image here or click to browse</DropLabel>
                    <DropSub>PNG, JPG, GIF, WebP — will be attached to the story</DropSub>
                  </DropZone>
                )}
              </Field>
            </>
          )}
        </Body>

        <Footer>
          {busy && (
            <PhaseLabel>
              <Spinner />
              {phase === "creating" ? "Creating story…" : "Uploading screenshot…"}
            </PhaseLabel>
          )}
          <Buttons>
            <CancelBtn onClick={onClose} disabled={busy}>
              {phase === "done" ? "Close" : "Cancel"}
            </CancelBtn>
            {configured && phase !== "done" && (
              <SubmitBtn
                disabled={busy || !summary.trim() || !projectKey}
                onClick={handleSubmit}
              >
                {attachFile ? "Create & Attach" : "Create Story"}
              </SubmitBtn>
            )}
          </Buttons>
        </Footer>
      </Card>
    </Backdrop>
  );
}
