import React, { useEffect, useMemo, useState } from "react";

// A lightweight wrapper that scales a fixed-size artboard to fit the viewport width
// while preserving the original design proportions.
export default function ResponsiveArtboard({ designWidth = 1366, designHeight, children }) {
  const [scale, setScale] = useState(1);

  const updateScale = () => {
    const viewportWidth = window.innerWidth || document.documentElement.clientWidth;
    // Scale based on width only to keep the design proportions intact
    const nextScale = viewportWidth / designWidth;
    setScale(nextScale);
  };

  useEffect(() => {
    updateScale();
    window.addEventListener("resize", updateScale);
    window.addEventListener("orientationchange", updateScale);
    return () => {
      window.removeEventListener("resize", updateScale);
      window.removeEventListener("orientationchange", updateScale);
    };
  }, [designWidth]);

  const containerStyle = useMemo(() => {
    const scaledHeight = designHeight ? Math.ceil(designHeight * scale) : undefined;
    return {
      // Ensure the page takes full width and centers the artboard
      width: "100vw",
      display: "flex",
      justifyContent: "center",
      overflowX: "hidden",
      // Reserve vertical space so the outer container matches the scaled height
      minHeight: scaledHeight,
    };
  }, [scale, designHeight]);

  const artboardStyle = useMemo(() => {
    return {
      width: `${designWidth}px`,
      height: designHeight ? `${designHeight}px` : undefined,
      transform: `scale(${scale})`,
      transformOrigin: "top center",
      position: "relative",
    };
  }, [scale, designWidth, designHeight]);

  return (
    <div style={containerStyle}>
      <div style={artboardStyle}>{children}</div>
    </div>
  );
}


