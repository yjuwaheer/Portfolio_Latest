import React, { useEffect, useRef, useState } from "react";
// Components
import PhotoArt, { filterOf, LOOKS } from "../PhotoArt";
import Scene from "../Scene";
import Segments from "../Segments";
// Context
import { useScreen } from "../../../contexts/LaptopContext";
// Lib
import { isWithin, Look } from "../../../lib/laptop/files";
import { skyAt, sunShareAt } from "../../../lib/laptop/sky";

// Off until you ask; "picture" stands in for a camera.
type Mode = "off" | "asking" | "live" | "picture" | "none";

const CameraProgram = () => {
  const { computer, state } = useScreen();
  const { camera, fileTree, now } = state;
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream>();
  const [mode, setMode] = useState<Mode>("off");
  const [count, setCount] = useState(0);
  const [flash, setFlash] = useState(false);
  const filter = filterOf(camera.look);
  const sky = skyAt(now);
  const sun = Math.round(sunShareAt(now) * 100) / 100;
  const last = Object.keys(fileTree)
    .filter((id) => fileTree[id].kind === "photo" && !isWithin(fileTree, "trash", id))
    .sort((a, b) => (fileTree[b].shot?.at || 0) - (fileTree[a].shot?.at || 0))[0];

  // The camera goes off with the window.
  useEffect(
    () => () => stream.current?.getTracks().forEach((track) => track.stop()),
    []
  );

  const turnOn = async () => {
    setMode("asking");
    try {
      if (!navigator.mediaDevices) throw new Error("No camera here");
      const live = await navigator.mediaDevices.getUserMedia({
        video: { width: 1280, height: 720 },
        audio: false,
      });
      stream.current = live;
      setMode("live");
      window.setTimeout(() => {
        if (!video.current) return;
        video.current.srcObject = live;
        video.current.play().catch(() => {});
      }, 0);
    } catch {
      setMode("none");
    }
  };

  const take = () => {
    setFlash(true);
    window.setTimeout(() => setFlash(false), 260);
    const seen = video.current;
    if (mode === "live" && seen?.videoWidth) {
      const canvas = document.createElement("canvas");
      const width = 960;
      const height = Math.round((width * seen.videoHeight) / seen.videoWidth);
      const context = canvas.getContext("2d");
      canvas.width = width;
      canvas.height = height;
      if (context) {
        context.filter = filter;
        // As in a mirror, the way the viewfinder shows it.
        context.translate(width, 0);
        context.scale(-1, 1);
        context.drawImage(seen, 0, 0, width, height);
      }
      computer.takePhoto({
        look: camera.look,
        src: canvas.toDataURL("image/jpeg", 0.82),
      });
    } else {
      computer.takePhoto({ look: camera.look, from: "hill", sky, sun });
    }
  };

  const shoot = () => {
    if (!camera.wait) return take();
    let left = 3;
    setCount(left);
    const timer = window.setInterval(() => {
      left -= 1;
      if (left) return setCount(left);
      window.clearInterval(timer);
      setCount(0);
      take();
    }, 1000);
  };

  const ready = mode === "live" || mode === "picture";
  let view: JSX.Element;
  if (mode === "live") {
    view = (
      <video
        ref={video}
        muted
        playsInline
        style={{ filter }}
        aria-label="What your camera sees"
      />
    );
  } else if (mode === "picture") {
    view = (
      <div
        className="os-camera-feed"
        style={{ filter }}
        role="img"
        aria-label="A picture of Signal Hill, standing in for a camera"
      >
        <Scene sky={sky} from="hill" sun={sunShareAt(now)} />
      </div>
    );
  } else {
    view = (
      <div className="os-camera-off">
        <h3>{mode === "none" ? "No camera here" : "Take a photo"}</h3>
        <p>
          {mode === "none"
            ? "This browser did not let the laptop use a camera. You can still try the looks on a picture."
            : "The camera turns on only when you ask. Photos go to your Pictures folder and stay in your browser."}
        </p>
        <div className="os-answers">
          {mode !== "none" && (
            <button
              type="button"
              className="os-button os-button-light"
              data-first=""
              disabled={mode === "asking"}
              onClick={turnOn}
            >
              {mode === "asking" ? "Waiting for your browser…" : "Turn on the camera"}
            </button>
          )}
          <button type="button" className="os-button" onClick={() => setMode("picture")}>
            Use a picture instead
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="os-camera os-column">
      <div className="os-lens">
        {view}
        {count > 0 && (
          <b className="os-count" aria-live="assertive">
            {count}
          </b>
        )}
        {flash && <i className="os-flash" />}
      </div>
      <div className="os-looks">
        <Segments<Look>
          label="Look"
          choices={LOOKS.map(([key, name]) => [key, name])}
          value={camera.look}
          onPick={(look) => computer.put("camera", { look })}
        />
      </div>
      <div className="os-camera-bar">
        <button
          type="button"
          className="os-last-photo"
          aria-label={last ? `Open ${fileTree[last].name} in Photos` : "No photos yet"}
          disabled={!last}
          onClick={() => last && computer.open(last)}
        >
          {last && <PhotoArt file={fileTree[last]} />}
        </button>
        <button
          type="button"
          className="os-shutter"
          aria-label="Take a photo"
          disabled={!ready || count > 0}
          onClick={shoot}
        />
        <button
          type="button"
          className="os-wait"
          aria-pressed={camera.wait}
          aria-label="Wait three seconds before the photo"
          onClick={() => computer.put("camera", { wait: !camera.wait })}
        >
          3 s
        </button>
      </div>
    </div>
  );
};

export default CameraProgram;
