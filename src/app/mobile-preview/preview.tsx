"use client";

import { useState } from "react";
import Link from "next/link";
import styles from "./preview.module.css";

export function MobilePreview() {
  const [width, setWidth] = useState(390);
  return (
    <main className={styles.page}>
      <header className={styles.toolbar}>
        <div>
          <h1>Mobile preview</h1>
          <p>Interactive Venky Traders website</p>
        </div>
        <div className={styles.controls}>
          <label htmlFor="preview-width">Screen width</label>
          <select id="preview-width" value={width} onChange={event => setWidth(Number(event.target.value))}>
            {[320, 360, 390, 430].map(size => <option key={size} value={size}>{size}px</option>)}
          </select>
          <Link href="/">Open website</Link>
        </div>
      </header>
      <div className={styles.device} style={{ width: width + 16 }}>
        <iframe src="/" title="Venky Traders mobile website" className={styles.screen} />
      </div>
    </main>
  );
}
