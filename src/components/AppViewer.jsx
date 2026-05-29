import { useEffect, useRef, useState } from "react";
import styled from "styled-components";
import TesterToolbar from "./TesterToolbar.jsx";
import SnipOverlay from "./SnipOverlay.jsx";
import JiraModal from "./JiraModal.jsx";

const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  flex: 1;
  height: calc(100vh - 65px);
`;

const Frame = styled.iframe`
  flex: 1;
  width: 100%;
  border: none;
  background: ${({ theme }) => theme.colors.bg};
`;

function timestamp() {
  const d = new Date();
  return (
    [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-") +
    "_" +
    [String(d.getHours()).padStart(2, "0"), String(d.getMinutes()).padStart(2, "0"), String(d.getSeconds()).padStart(2, "0")].join("-")
  );
}

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function pickMimeType() {
  for (const t of ["video/webm;codecs=vp9", "video/webm"]) {
    if (MediaRecorder.isTypeSupported(t)) return t;
  }
  return "";
}

async function openDisplayStream() {
  return navigator.mediaDevices.getDisplayMedia({
    video: true,
    preferCurrentTab: true,      // Chrome pre-selects current tab → 1-click Allow
    selfBrowserSurface: "include",
    surfaceSwitching: "exclude",
  });
}

export default function AppViewer({ app, envId }) {
  const snap = app.environments[envId];
  const appUrl = `https://${snap.url}`;

  const [reloadKey, setReloadKey] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [snipOpen, setSnipOpen] = useState(false);
  const [jiraOpen, setJiraOpen] = useState(false);

  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);
  const recordStreamRef = useRef(null);
  const micStreamRef = useRef(null);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      recordStreamRef.current?.getTracks().forEach((t) => t.stop());
      micStreamRef.current?.getTracks().forEach((t) => t.stop());
      clearInterval(timerRef.current);
    };
  }, []);

  // ─── Screenshot ────────────────────────────────────────────────────────────
  // Show the snip overlay immediately (no dialog). The permission dialog appears
  // only after the user has drawn their selection — and only on the very first
  // capture in this session. All later captures reuse the stream silently.

  function handleScreenshot() {
    setSnipOpen(true);
  }

  async function handleSnipCapture(rect) {
    // Stay in capture mode — overlay remains open until the user presses Esc.
    let stream;
    try {
      stream = await openDisplayStream();
    } catch {
      return; // user cancelled the dialog
    }

    // Brief pause so the permission dialog fully closes before we grab a frame
    await new Promise((r) => setTimeout(r, 150));

    const track = stream.getVideoTracks()[0];
    let bitmap;
    try {
      bitmap = await new ImageCapture(track).grabFrame();
    } catch {
      const video = document.createElement("video");
      video.srcObject = new MediaStream([track]);
      video.muted = true;
      await new Promise((r) => { video.onloadedmetadata = () => video.play().then(r); });
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      bitmap = await createImageBitmap(video);
    }

    // Stop the stream immediately — removes the "Sharing" bar from Chrome
    stream.getTracks().forEach((t) => t.stop());

    const scaleX = bitmap.width / window.innerWidth;
    const scaleY = bitmap.height / window.innerHeight;
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(rect.width * scaleX));
    canvas.height = Math.max(1, Math.round(rect.height * scaleY));
    canvas.getContext("2d").drawImage(
      bitmap,
      Math.round(rect.left * scaleX), Math.round(rect.top * scaleY),
      canvas.width, canvas.height,
      0, 0, canvas.width, canvas.height
    );
    canvas.toBlob((blob) => triggerDownload(blob, `${app.name}_${envId}_${timestamp()}.png`), "image/png");
  }

  // ─── Recording ─────────────────────────────────────────────────────────────
  // Full tab recording. Reuses the shared display stream when available — so if
  // the user already took a screenshot this session, Record starts with no dialog.

  async function handleRecordToggle() {
    if (isRecording) {
      mediaRecorderRef.current?.stop(); // onstop handles stream cleanup + download
      clearInterval(timerRef.current);
      setIsRecording(false);
      setRecordingSeconds(0);
      return;
    }

    let stream;
    try {
      stream = await openDisplayStream();
    } catch {
      return;
    }

    let micStream;
    try {
      micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      micStream = null;
    }

    recordStreamRef.current = stream;
    micStreamRef.current = micStream;
    chunksRef.current = [];

    const combined = new MediaStream([
      ...stream.getVideoTracks(),
      ...(micStream?.getAudioTracks() ?? []),
    ]);
    const mimeType = pickMimeType();
    const recorder = new MediaRecorder(combined, mimeType ? { mimeType } : {});
    mediaRecorderRef.current = recorder;

    recorder.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data); };
    recorder.onstop = () => {
      // Stop the display stream — removes the "Sharing" bar from Chrome
      recordStreamRef.current?.getTracks().forEach((t) => t.stop());
      micStreamRef.current?.getTracks().forEach((t) => t.stop());
      recordStreamRef.current = null;
      const blob = new Blob(chunksRef.current, { type: "video/webm" });
      triggerDownload(blob, `${app.name}_${envId}_${timestamp()}.webm`);
      chunksRef.current = [];
    };

    // User clicked "Stop sharing" in Chrome's native bar
    stream.getVideoTracks()[0].addEventListener("ended", () => {
      if (mediaRecorderRef.current?.state === "recording") mediaRecorderRef.current.stop();
      clearInterval(timerRef.current);
      setIsRecording(false);
      setRecordingSeconds(0);
    }, { once: true });

    recorder.start(250);
    setIsRecording(true);
    timerRef.current = setInterval(() => setRecordingSeconds((s) => s + 1), 1000);
  }

  // ─── Render ────────────────────────────────────────────────────────────────

  return (
    <Wrapper>
      <TesterToolbar
        snap={snap}
        appUrl={appUrl}
        isRecording={isRecording}
        recordingSeconds={recordingSeconds}
        onScreenshot={handleScreenshot}
        onRecordToggle={handleRecordToggle}
        onReload={() => setReloadKey((k) => k + 1)}
        onCreateStory={() => setJiraOpen(true)}
      />
      <Frame key={reloadKey} src={appUrl} title={app.name} />

      {snipOpen && (
        <SnipOverlay
          onCapture={handleSnipCapture}
          onCancel={() => setSnipOpen(false)}
          hint="Drag to select an area to capture · Esc to cancel"
        />
      )}

      {jiraOpen && (
        <JiraModal
          app={app}
          snap={snap}
          envId={envId}
          onClose={() => setJiraOpen(false)}
        />
      )}
    </Wrapper>
  );
}
