import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { App } from "@modelcontextprotocol/ext-apps";

type Operation = "blur_faces" | "blur_license_plates" | "blur_background" | "remove_background" | "blur_anything" | "blur_video_background";
const operations: { value: Operation; label: string; imageOnly?: boolean; videoOnly?: boolean }[] = [
  { value: "blur_faces", label: "Blur faces" },
  { value: "blur_license_plates", label: "Blur license plates" },
  { value: "blur_background", label: "Blur image background", imageOnly: true },
  { value: "remove_background", label: "Remove image background", imageOnly: true },
  { value: "blur_anything", label: "Blur described object" },
  { value: "blur_video_background", label: "Blur video background", videoOnly: true },
];

function Workspace() {
  const [app, setApp] = useState<App | null>(null);
  const [url, setUrl] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [fileData, setFileData] = useState<string>("");
  const [preview, setPreview] = useState<string>("");
  const [outputUrl, setOutputUrl] = useState<string>("");
  const [jobId, setJobId] = useState("");
  const [progress, setProgress] = useState(0);
  const [mediaType, setMediaType] = useState<"image" | "video">("image");
  const [operation, setOperation] = useState<Operation>("blur_faces");
  const [description, setDescription] = useState("");
  const [strength, setStrength] = useState(0.8);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const [theme, setTheme] = useState("dark");
  const [canFullscreen, setCanFullscreen] = useState(false);

  useEffect(() => {
    const host = (window as Window & { openai?: { widgetState?: Record<string, unknown> } }).openai;
    const saved = host?.widgetState;
    if (typeof saved?.url === "string") setUrl(saved.url);
    if (saved?.mediaType === "image" || saved?.mediaType === "video") setMediaType(saved.mediaType);
    if (typeof saved?.description === "string") setDescription(saved.description);
    const client = new App({ name: "BGBlur Workspace", version: "1.0.0" });
    client.ontoolinput = ({ arguments: args }) => {
      if (typeof args?.media_url === "string") setUrl(args.media_url);
      if (args?.media_type === "image" || args?.media_type === "video") setMediaType(args.media_type);
    };
    client.ontoolresult = (value) => {
      const content = value.structuredContent as { media_url?: string; media_type?: string } | undefined;
      if (typeof content?.media_url === "string") setUrl(content.media_url);
      if (content?.media_type === "image" || content?.media_type === "video") setMediaType(content.media_type);
    };
    client.onhostcontextchanged = (context) => {
      if (context.theme) setTheme(context.theme);
    };
    client.connect().then(() => {
      setApp(client);
      const context = client.getHostContext();
      if (context?.theme) setTheme(context.theme);
      setCanFullscreen(context?.availableDisplayModes?.includes("fullscreen") ?? false);
    }).catch(() => setError("Could not connect the workspace to ChatGPT. Reopen the BGBlur tool."));
    return () => { void client.close(); };
  }, []);

  function selectFile(selected: File | undefined) {
    if (!selected) return;
    const nextType = selected.type.startsWith("video/") ? "video" : selected.type.startsWith("image/") ? "image" : null;
    if (!nextType) { setError("Choose an image or video file."); return; }
    const max = nextType === "image" ? 10 * 1024 * 1024 : 25 * 1024 * 1024;
    if (selected.size > max) { setError(`File is too large. Use a public URL for files over ${nextType === "image" ? 10 : 25} MB.`); return; }
    setError(""); setFileData(""); setFile(selected); setMediaType(nextType); setOperation("blur_faces"); setUrl(""); setProgress(0);
    if (preview.startsWith("blob:")) URL.revokeObjectURL(preview);
    setPreview(URL.createObjectURL(selected));
    const reader = new FileReader();
    reader.onprogress = (event) => { if (event.lengthComputable) setProgress(Math.round(event.loaded / event.total * 100)); };
    reader.onload = () => { setFileData(String(reader.result)); setProgress(100); };
    reader.onerror = () => setError("Could not read the selected file.");
    reader.readAsDataURL(selected);
  }

  useEffect(() => {
    const host = (window as Window & { openai?: { setWidgetState?: (state: Record<string, unknown>) => void } }).openai;
    host?.setWidgetState?.({ url, mediaType, operation, description, strength });
  }, [url, mediaType, operation, description, strength]);

  async function run() {
    setError(""); setResult(""); setOutputUrl(""); setJobId("");
    if (!file) {
      let parsed: URL;
      try { parsed = new URL(url); } catch { setError("Enter a valid public HTTPS media URL or choose a file."); return; }
      if (parsed.protocol !== "https:") { setError("Use an HTTPS media URL."); return; }
    } else if (!fileData) { setError("Wait for the file to finish loading."); return; }
    if (operation === "blur_anything" && !description.trim()) { setError("Describe the object to blur."); return; }
    if (!app) { setError("The workspace is still connecting."); return; }
    setBusy(true);
    try {
      const args: Record<string, unknown> = { blur_strength: strength };
      if (file) args.media_file = fileData;
      else if (operation === "blur_background" || operation === "remove_background") args.image_url = url;
      else if (operation === "blur_video_background") args.video_url = url;
      else args.media_url = url;
      if (operation !== "blur_background" && operation !== "remove_background" && operation !== "blur_video_background") args.media_type = mediaType;
      if (operation === "blur_anything") args.prompt = description.trim();
      const response = await app.callServerTool({ name: operation, arguments: args });
      const text = response.content?.filter((part) => part.type === "text").map((part) => part.text).join("\n") || JSON.stringify(response.structuredContent ?? {});
      if (response.isError) setError(text || "BGBlur could not process this media.");
      else {
        setResult(text);
        try { const data = JSON.parse(text); const link = data.output_url || data.result_url || data.image_url || data.video_url || data.media_url; if (typeof link === "string" && link.startsWith("https://")) setOutputUrl(link); if (typeof data.job_id === "string") setJobId(data.job_id); } catch {}
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "BGBlur could not process this media.");
    } finally { setBusy(false); }
  }

  async function refreshJob() {
    if (!app || !jobId) return;
    setBusy(true); setError("");
    try {
      const response = await app.callServerTool({ name: "get_job_status", arguments: { job_id: jobId } });
      const text = response.content?.filter((part) => part.type === "text").map((part) => part.text).join("\n") || "";
      if (response.isError) setError(text);
      else { setResult(text); try { const data = JSON.parse(text); const link = data.output_url || data.result_url; if (typeof link === "string" && link.startsWith("https://")) setOutputUrl(link); } catch {} }
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not check the job."); }
    finally { setBusy(false); }
  }

  const visibleOperations = operations.filter((item) => !item.imageOnly || mediaType === "image").filter((item) => !item.videoOnly || mediaType === "video");
  return <main data-theme={theme}>
    <header><div className="mark">B</div><div><h1>BGBlur</h1><p>Private media workspace</p></div>{canFullscreen && <button className="expand" onClick={() => { void app?.requestDisplayMode({ mode: "fullscreen" }); }}>Expand</button>}</header>
    <section className="panel">
      <h2>Process media</h2>
      <p className="hint">Paste a public HTTPS image or video link. BGBlur processes it using your connected account.</p>
      <label>Media URL<input type="url" value={url} onChange={(event) => { setUrl(event.target.value); if (event.target.value) { setFile(null); setFileData(""); setPreview(""); } }} placeholder="https://example.com/photo.jpg" /></label>
      <label>Or choose a file<input type="file" accept="image/*,video/mp4,video/webm,video/quicktime" onChange={(event) => selectFile(event.target.files?.[0])} /></label>
      {file && <p className="hint">{file.name} · {progress}% ready</p>}
      {preview && (mediaType === "image" ? <img className="preview" src={preview} alt="Original media preview" /> : <video className="preview" src={preview} controls />)}
      <div className="row"><label>Media type<select value={mediaType} onChange={(event) => { const next = event.target.value as "image" | "video"; setMediaType(next); setOperation("blur_faces"); }}><option value="image">Image</option><option value="video">Video</option></select></label><label>Operation<select value={operation} onChange={(event) => setOperation(event.target.value as Operation)}>{visibleOperations.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select></label></div>
      {operation === "blur_anything" && <label>Object to blur<input value={description} onChange={(event) => setDescription(event.target.value)} placeholder="e.g. all phone screens" /></label>}
      {operation !== "remove_background" && <label>Blur strength: {strength.toFixed(1)}<input type="range" min="0" max="1" step="0.1" value={strength} onChange={(event) => setStrength(Number(event.target.value))} /></label>}
      <button disabled={busy || !app} onClick={run}>{busy ? "Processing…" : "Process with BGBlur"}</button>
    </section>
    {error && <section className="message error" role="alert">{error}</section>}
    {result && <section className="panel"><h2>Result</h2>{mediaType === "image" && preview && outputUrl && <div className="comparison"><div><span>Original</span><img src={preview} alt="Original image" /></div><div><span>Processed</span><img src={outputUrl} alt="Processed image" /></div></div>}{jobId && <button className="resultLink" disabled={busy} onClick={refreshJob}>Check job status</button>}{outputUrl && <><button className="resultLink" onClick={() => { void app?.openLink({ url: outputUrl }); }}>Open processed media</button><p className="hint">Use the link to download the result.</p></>}<pre>{result}</pre></section>}
  </main>;
}

const style = document.createElement("style");
style.textContent = `:root{font-family:Inter,system-ui,sans-serif}body{margin:0}main{--bg:#101820;--fg:#f4f7f8;--panel:#1d2a33;--border:#354650;--muted:#aec0c7;--accent:#54c8d0;background:var(--bg);color:var(--fg);min-height:100vh;padding:22px;box-sizing:border-box}main[data-theme=light]{--bg:#f5f9fa;--fg:#16313b;--panel:#fff;--border:#d5e2e6;--muted:#536c75;--accent:#146e77}header{display:flex;gap:12px;align-items:center;margin-bottom:20px}.expand{width:auto;margin-left:auto;padding:8px 12px}.mark{width:40px;height:40px;border-radius:12px;background:#166d78;color:white;display:grid;place-items:center;font-weight:800}h1,h2,p{margin:0}h1{font-size:20px}h2{font-size:17px;margin-bottom:10px}header p,.hint{color:var(--muted);font-size:13px}.panel,.message{background:var(--panel);border:1px solid var(--border);border-radius:16px;padding:18px;margin-bottom:16px}.hint{line-height:1.5;margin-bottom:16px}label{display:block;font-size:13px;font-weight:600;margin:12px 0;flex:1}input,select{display:block;width:100%;box-sizing:border-box;margin-top:7px;border:1px solid var(--border);border-radius:9px;padding:10px;background:var(--bg);color:var(--fg);font:inherit}input[type=range]{padding:0}button{width:100%;border:0;border-radius:10px;padding:12px;background:var(--accent);color:#082a30;font-weight:700;cursor:pointer}button:disabled{opacity:.5;cursor:wait}.row{display:flex;gap:12px}pre{white-space:pre-wrap;overflow-wrap:anywhere;font:12px/1.5 ui-monospace,monospace}.error{color:#ffb4ae}.preview{display:block;width:100%;max-height:280px;object-fit:contain;border-radius:10px;margin:12px 0;background:#071015}.resultLink{margin:8px 0;background:transparent;color:var(--accent);border:1px solid var(--accent)}.comparison{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:12px 0}.comparison img{width:100%;max-height:220px;object-fit:contain}.comparison span{font-size:12px;color:var(--muted)}@media(max-width:480px){.row{display:block}main{padding:14px}}`;
document.head.appendChild(style);
createRoot(document.getElementById("root")!).render(<Workspace />);
