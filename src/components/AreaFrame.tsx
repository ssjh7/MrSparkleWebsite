"use client";

import { useEffect, useRef, useState } from "react";

export function AreaFrame() {
  const frame = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState<number | undefined>(undefined);
  useEffect(() => {
    const listener = (e: MessageEvent) => {
      if (e.source === frame.current?.contentWindow && e.data?.type === "mr-sparkle-coverage-size" && Number.isFinite(e.data.height)) {
        setHeight(Math.min(1350, Math.max(300, Math.ceil(e.data.height) + 2)));
      }
    };
    window.addEventListener("message", listener);
    return () => window.removeEventListener("message", listener);
  }, []);
  return <iframe ref={frame} title="Interactive Mr Sparkle service zones and visit rates" className="aqua-map-frame" src="/aqua/coverage.html" sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox" style={height ? { height } : undefined} />;
}
