/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef } from 'react';
import { mountGearAndGrave } from './game/gearAndGrave';

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const padRef = useRef<HTMLDivElement | null>(null);
  const hintRef = useRef<HTMLParagraphElement | null>(null);

  useEffect(() => {
    if (
      !canvasRef.current ||
      !menuRef.current ||
      !wrapRef.current ||
      !padRef.current ||
      !hintRef.current
    ) {
      return;
    }

    return mountGearAndGrave({
      canvas: canvasRef.current,
      menu: menuRef.current,
      wrap: wrapRef.current,
      touchPad: padRef.current,
      hint: hintRef.current,
    });
  }, []);

  return (
    <main className="fixed inset-0 w-screen h-dvh overflow-hidden bg-[#0d101a]">
      <div id="app">
        <div id="wrap" ref={wrapRef}>
          <canvas id="c" ref={canvasRef} width={960} height={540} />
          <div id="menu" ref={menuRef} hidden />
        </div>
        <div id="pad" ref={padRef} hidden>
          <div className="pad-left">
            <div className="joy-wrap">
              <div className="joy-base" id="joy-move" data-joy="move">
                <div className="joy-nub" id="joy-move-nub" />
                <span className="joy-lbl">MOVE / DROP</span>
              </div>
            </div>
            <div className="pad-util">
              <span className="pad-btn" data-k="use">Use</span>
              <span className="pad-btn" data-k="bag">Bag</span>
              <span className="pad-btn pad-sm pad-dummy" id="pad-dummy-btn" data-k="dummy" hidden>Dummy</span>
              <span className="pad-btn pad-sm pad-recall" id="pad-recall-btn" data-k="recall" hidden>⌂ Hub</span>
              <span className="pad-btn pad-sm pad-soul" id="pad-soul-btn" data-k="spectral" hidden>Soul</span>
            </div>
          </div>
          <div className="pad-right">
            <div className="pad-skills">
              <span className="pad-btn pad-sm" data-k="s1">S1</span>
              <span className="pad-btn pad-sm" data-k="s2">S2</span>
              <span className="pad-btn pad-sm" data-k="s3">S3</span>
              <span className="pad-btn pad-sm" data-k="s4">S4</span>
              <span className="pad-btn pad-sm" data-k="s5">S5</span>
              <span className="pad-btn pad-sm" data-k="flask">Flask</span>
            </div>
            <div className="pad-combat">
              <div className="pad-act-col">
                <span className="pad-btn pad-sm pad-lock" id="pad-lock-btn" data-k="lockon">◎ Lock</span>
                <span className="pad-btn pad-sm" id="pad-reload-btn" data-k="reload" hidden>↻ Load</span>
                <span className="pad-btn pad-lg" data-k="jump">Jump</span>
                <span className="pad-btn" data-k="dodge">Dodge</span>
                <span className="pad-btn pad-sm pad-guard" id="pad-parry-btn" data-k="parry">🛡 Guard</span>
              </div>
              <div className="joy-wrap">
                <div className="joy-base joy-aim" id="joy-aim" data-joy="aim">
                  <div className="joy-nub" id="joy-aim-nub" />
                  <span className="joy-lbl">AIM · ATK</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        <p className="dim" id="hint" ref={hintRef} />
      </div>
    </main>
  );
}
