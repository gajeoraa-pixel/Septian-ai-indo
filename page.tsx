 "use client";

import { useEffect, useState } from "react";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
const styles = ["3D Animation", "Realistic", "Cinematic", "Anime", "Cartoon", "Fantasy", "Sci-Fi"];
const examples = [
  "Seekor naga raksasa terbang di atas kota futuristik saat matahari terbenam, animasi 3D sinematik.",
  "Robot kecil menjelajahi hutan bercahaya dengan jamur bioluminesen, kamera tracking, detail realistis.",
  "Pulau terapung di atas awan, air terjun mengalir ke langit, dunia fantasi 3D."
];

export default function Home() {
  const [prompt, setPrompt] = useState("");
  const [negative, setNegative] = useState("blurry, low quality, distorted, watermark");
  const [style, setStyle] = useState("3D Animation");
  const [ratio, setRatio] = useState("16:9");
  const [duration, setDuration] = useState(5);
  const [resolution, setResolution] = useState("720p");
  const [jobId, setJobId] = useState("");
  const [status, setStatus] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [connected, setConnected] = useState<boolean | null>(null);

  useEffect(() => {
    fetch(`${API}/api/health`).then(r => r.json()).then(d => setConnected(!!d.comfyui_connected)).catch(() => setConnected(false));
  }, []);

  useEffect(() => {
    if (!jobId || !busy) return;
    const timer = setInterval(async () => {
      try {
        const r = await fetch(`${API}/api/jobs/${jobId}`);
        const d = await r.json();
        if (!r.ok) throw new Error(d.detail || "Gagal memeriksa status.");
        setStatus(d.status);
        if (d.status === "completed" && d.video_url) {
          setVideoUrl(d.video_url);
          setBusy(false);
        } else if (d.status === "completed_no_video") {
          setError(d.detail || "Video tidak ditemukan pada output workflow.");
          setBusy(false);
        }
      } catch (e: any) {
        setError(e.message || "Tidak dapat memeriksa status.");
        setBusy(false);
      }
    }, 3000);
    return () => clearInterval(timer);
  }, [jobId, busy]);

  async function generate() {
    setError(""); setVideoUrl(""); setStatus("mengirim");
    if (prompt.trim().length < 3) { setError("Tulis prompt minimal 3 karakter."); return; }
    setBusy(true);
    try {
      const r = await fetch(`${API}/api/generate`, {
        method: "POST", headers: {"Content-Type":"application/json"},
        body: JSON.stringify({prompt, negative_prompt: negative, style, aspect_ratio: ratio, duration, resolution})
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.detail || "Permintaan generate gagal.");
      setJobId(d.job_id); setStatus("queued");
    } catch (e: any) {
      setError(e.message || "Backend tidak dapat dihubungi.");
      setBusy(false); setStatus("");
    }
  }

  function enhance() {
    const suffix = style === "3D Animation"
      ? "Animasi 3D berkualitas tinggi, model dan tekstur detail, pencahayaan global illumination, gerakan natural, komposisi sinematik, kamera bergerak halus."
      : `${style}, detail visual tinggi, pencahayaan terarah, gerakan natural, komposisi sinematik, kamera bergerak halus.`;
    if (prompt.trim()) setPrompt(`${prompt.trim()}. ${suffix}`);
  }

  return (
    <main className="shell">
      <nav className="nav">
        <div className="brandMark">S<span>AI</span></div>
        <div className="brandText"><b>SEPTIAN AI INDO</b><small>VERSION 0.1</small></div>
        <div className="navRight"><span className="liveDot" /> AI VIDEO STUDIO</div>
      </nav>

      <section className="hero">
        <div className="eyebrow"><span /> YOUR PERSONAL AI CREATIVE STUDIO</div>
        <h1>Ubah Imajinasi<br/><em>Menjadi Video.</em></h1>
        <p>Buat video dari kata-kata. Bangun dunia 3D, adegan sinematik, dan visual yang kamu bayangkan.</p>
        <div className="heroTags"><span>✦ TEXT TO VIDEO</span><span>◈ 3D GENERATION</span><span>⌁ IMAGE TO VIDEO*</span></div>
      </section>

      <section className="workspace">
        <div className="panel promptPanel">
          <div className="sectionHead"><div><span className="step">01</span><h2>Ceritakan videomu</h2></div><span className="muted">PROMPT STUDIO</span></div>
          <label className="fieldLabel" htmlFor="prompt">DESKRIPSI VIDEO</label>
          <textarea id="prompt" value={prompt} onChange={e=>setPrompt(e.target.value)} placeholder="Contoh: Seekor naga raksasa terbang di atas kota futuristik, cahaya matahari keemasan, animasi 3D sinematik..." />
          <div className="promptBottom"><span>{prompt.length}/4000 karakter</span><button className="textButton" onClick={enhance}>✦ Enhance prompt</button></div>
          <div className="examples"><span className="fieldLabel">COBA IDE</span><div>{examples.map((x,i)=><button key={i} onClick={()=>setPrompt(x)}>{["Naga futuristik","Hutan bercahaya","Pulau di awan"][i]} ↗</button>)}</div></div>
          <label className="fieldLabel" htmlFor="negative">NEGATIVE PROMPT <span className="muted">(opsional)</span></label>
          <input id="negative" value={negative} onChange={e=>setNegative(e.target.value)} />
        </div>

        <div className="panel settingsPanel">
          <div className="sectionHead"><div><span className="step">02</span><h2>Pengaturan</h2></div><span className="muted">VIDEO SETUP</span></div>
          <label className="fieldLabel">GAYA VISUAL</label>
          <div className="styleGrid">{styles.map(s=><button key={s} className={style===s?"style active":"style"} onClick={()=>setStyle(s)}>{s==="3D Animation"?"◇ ":s==="Realistic"?"◉ ":s==="Cinematic"?"▣ ":"✧ "}{s}</button>)}</div>
          <div className="twoCols">
            <div><label className="fieldLabel" htmlFor="ratio">RASIO</label><select id="ratio" value={ratio} onChange={e=>setRatio(e.target.value)}><option>16:9</option><option>9:16</option><option>1:1</option></select></div>
            <div><label className="fieldLabel" htmlFor="duration">DURASI</label><select id="duration" value={duration} onChange={e=>setDuration(Number(e.target.value))}><option value={5}>5 detik</option><option value={10}>10 detik</option><option value={15}>15 detik</option><option value={30}>30 detik</option></select></div>
          </div>
          <label className="fieldLabel" htmlFor="resolution">RESOLUSI TARGET</label>
          <select id="resolution" value={resolution} onChange={e=>setResolution(e.target.value)}><option>720p</option><option>1080p</option><option>480p</option></select>
          <div className="engineInfo"><div className="engineIcon">✳</div><div><b>Open-source video engine</b><small>ComfyUI + model video yang kamu pasang</small></div><span className={connected?"statusGood":"statusBad"}>{connected===null?"MEMERIKSA":connected?"TERHUBUNG":"OFFLINE"}</span></div>
          <button className="generate" onClick={generate} disabled={busy}>{busy?<><span className="spinner"/> MEMPROSES VIDEO...</>:<>✦ &nbsp; GENERATE VIDEO <span>→</span></>}</button>
          <p className="finePrint">Penggunaan gratis melalui engine milikmu. GPU dan model AI harus tersedia.</p>
        </div>
      </section>

      <section className="panel resultPanel">
        <div className="sectionHead"><div><span className="step">03</span><h2>Hasil kreasi</h2></div><span className="muted">YOUR OUTPUT</span></div>
        {error && <div className="errorBox">⚠ {error}</div>}
        {videoUrl ? <div className="videoResult"><video controls src={videoUrl} /><a className="download" href={videoUrl} target="_blank" rel="noreferrer" download>↓ Download / buka video</a></div> :
          <div className="emptyStage"><div className="orb"><span>✦</span></div><b>{busy?"AI sedang merender imajinasimu": "Kanvas videomu menunggu"}</b><p>{busy?`Status: ${status}. Proses dapat memerlukan waktu beberapa menit.`:"Tulis prompt, atur gaya visual, lalu tekan Generate Video."}</p>{busy&&<div className="progress"><i/></div>}</div>}
      </section>
      <footer><div className="footerBrand">SEPTIAN AI INDO <span>0.1</span></div><p>CREATE YOUR IMAGINATION INTO REALITY</p><small>© 2026 SEPTIAN AI INDO · Open-source powered</small></footer>
    </main>
  );
}
