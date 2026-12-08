(function (global) {
'use strict';

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getStratumBadgeStyle(stratumCode) {
  switch (stratumCode) {
    case 'OTTOMAN':
      return { label: 'STRATE OTTOMANE & RÉGENCE D’ALGER', color: '#B53D36' };
    case 'AMAZIGH':
      return { label: 'STRATE AMAZIGHE & MONTAGNARDE', color: '#9C6D1F' };
    case 'ANDALOUS':
      return { label: 'STRATE ANDALOUSE & CITADINE', color: '#1F5C4E' };
    default:
      return { label: 'STRATE ARABO-MAGHRÉBINE & 1882', color: '#2B4C7E' };
  }
}

function renderHeaderFooter(analysis, pageNum, sectionTitle) {
  const pageLabel = String(pageNum).padStart(2, '0');
  return {
    header: `
      <div class="running-header">
        <div class="rh-left">ORIGINES D’ALGÉRIE &nbsp;·&nbsp; <span class="rh-sec">${escapeHtml(sectionTitle)}</span></div>
        <div class="rh-right">${escapeHtml(analysis.archiveCode)} &nbsp;|&nbsp; ${escapeHtml(analysis.surnameUpper)}</div>
      </div>`,
    footer: `
      <div class="running-footer">
        <div class="rf-left">Dossier onomastique &amp; guide d’archives 1882 — Document éducatif et historique (@OriginesdAlgérie)</div>
        <div class="rf-right">PAGE <strong>${pageLabel}</strong> / 10</div>
      </div>`
  };
}

function buildDossierHtml(analysis) {
  const badge = getStratumBadgeStyle(analysis.stratumCode);
  const wilaya = analysis.wilaya;
  const locationLine = analysis.communeProvided
    ? `${wilaya.code} · ${wilaya.name.toUpperCase()} — ${analysis.commune.toUpperCase()}`
    : `${wilaya.code} · ${wilaya.name.toUpperCase()} (${wilaya.culturalRegion.toUpperCase()})`;

  const p2 = renderHeaderFooter(analysis, 2, 'AVANT-PROPOS & MÉTHODOLOGIE');
  const p3 = renderHeaderFooter(analysis, 3, 'ANALYSE ONOMASTIQUE');
  const p4 = renderHeaderFooter(analysis, 4, 'VARIANTES ORTHOGRAPHIQUES 1882');
  const p5 = renderHeaderFooter(analysis, 5, `TERRITOIRE · ${wilaya.name.toUpperCase()}`);
  const p6 = renderHeaderFooter(analysis, 6, 'LOI DU 23 MARS 1882');
  const p7 = renderHeaderFooter(analysis, 7, 'GUIDE PRATIQUE ANOM');
  const p8 = renderHeaderFooter(analysis, 8, 'ACTES 12S, APC & SCEC NANTES');
  const p9 = renderHeaderFooter(analysis, 9, 'CAHIER & ARBRE SUR 4 GÉNÉRATIONS');
  const p10 = renderHeaderFooter(analysis, 10, 'RÉPERTOIRE OFFICIEL & COLOPHON');

  const morphologyCards = analysis.morphology
    .map(
      (part) => `
      <div class="morph-box">
        <div class="morph-seg">${escapeHtml(part.segment)}</div>
        <div class="morph-role">${escapeHtml(part.role)}</div>
        <div class="morph-desc">${escapeHtml(part.meaning)}</div>
      </div>`
    )
    .join('');

  const variantPills = analysis.variants1882
    .map(
      (v, idx) => `
      <div class="variant-card ${idx === 0 ? 'variant-primary' : ''}">
        <span class="v-num">${String(idx + 1).padStart(2, '0')}</span>
        <span class="v-text">${escapeHtml(v)}</span>
      </div>`
    )
    .join('');

  const influencesTags = (analysis.secondaryInfluences || [])
    .map((inf) => `<span class="tag-pill">${escapeHtml(inf)}</span>`)
    .join('');

  const extraNotesHtml =
    analysis.extraContextNotes && analysis.extraContextNotes.length > 0
      ? `
      <div class="callout-gold compact-box">
        <div class="callout-title">Observation personnalisée liée à votre dossier</div>
        ${analysis.extraContextNotes.slice(0, 2).map((n) => `<p>${escapeHtml(n)}</p>`).join('')}
      </div>`
      : `
      <div class="callout-gold compact-box">
        <div class="callout-title">Clé de lecture territoriale pour ${escapeHtml(wilaya.name)}</div>
        <p>${escapeHtml(wilaya.localArchivesNote)}</p>
      </div>`;

  const anomPathNoTrailingDot = String(wilaya.anomPath || '').replace(/\.+$/, '');

  const familyNoteCover = analysis.familyNote
    ? `<div class="cover-note"><span class="cover-note-lbl">NOTE FAMILIALE ARCHIVÉE</span><p>« ${escapeHtml(analysis.familyNote)} »</p></div>`
    : '';

  const surnameQueryExample = analysis.variants1882.slice(0, 4).join(' », « ');

  return `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8" />
<title>Dossier Patronymique — ${escapeHtml(analysis.surname)} (${escapeHtml(wilaya.name)})</title>
<style>
  @page {
    size: A4;
    margin: 0;
  }
  * {
    box-sizing: border-box;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }
  html, body {
    margin: 0;
    padding: 0;
    background: #111418;
    font-family: 'Segoe UI', 'Liberation Sans', 'Helvetica Neue', Arial, sans-serif;
    color: #1B2026;
    font-size: 10pt;
    line-height: 1.48;
  }
  .serif {
    font-family: Georgia, 'Liberation Serif', 'Times New Roman', serif;
  }
  .page {
    width: 210mm;
    height: 297mm;
    position: relative;
    overflow: hidden;
    page-break-after: always;
    break-after: page;
  }
  .page:last-child {
    page-break-after: auto;
    break-after: auto;
  }

  /* ==================== PAGE 1 : COUVERTURE LUXE ATLAS ==================== */
  .page-cover {
    background: radial-gradient(circle at 80% 18%, #1F2630 0%, #111418 58%, #0B0D10 100%);
    color: #F7F2E7;
    padding: 14mm;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .cover-frame {
    border: 1.5pt solid #D4A24C;
    height: 100%;
    padding: 5mm;
    position: relative;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .cover-inner-frame {
    border: 0.6pt solid rgba(212, 162, 76, 0.45);
    height: 100%;
    padding: 13mm 14mm 11mm 14mm;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    position: relative;
  }
  .cover-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 0.6pt solid rgba(212, 162, 76, 0.35);
    padding-bottom: 5mm;
  }
  .cover-brand {
    letter-spacing: 1.8pt;
    font-size: 8pt;
    color: #D4A24C;
    font-weight: 700;
    text-transform: uppercase;
    white-space: nowrap;
  }
  .cover-ref {
    font-size: 7.8pt;
    letter-spacing: 0.9pt;
    color: rgba(247, 242, 231, 0.82);
    font-family: 'Consolas', 'Courier New', monospace;
    white-space: nowrap;
  }
  .cover-center {
    text-align: center;
    margin: auto 0;
    padding: 4mm 0;
  }
  .cover-emblem {
    margin: 0 auto 7mm auto;
    width: 68px;
    height: 68px;
  }
  .cover-kicker {
    display: inline-block;
    background: rgba(181, 61, 54, 0.22);
    border: 0.8pt solid #B53D36;
    color: #F0B8B4;
    font-size: 7.5pt;
    letter-spacing: 2pt;
    text-transform: uppercase;
    padding: 3.5pt 11pt;
    border-radius: 2pt;
    margin-bottom: 6mm;
    font-weight: 600;
  }
  .cover-prefix {
    font-size: 11pt;
    letter-spacing: 3.2pt;
    color: #D4A24C;
    text-transform: uppercase;
    margin: 0 0 3mm 0;
  }
  .cover-surname {
    font-family: Georgia, 'Liberation Serif', 'Times New Roman', serif;
    font-size: 38pt;
    line-height: 1.08;
    color: #F7F2E7;
    letter-spacing: 2pt;
    margin: 0 0 5mm 0;
    font-weight: 700;
    word-break: break-word;
  }
  .cover-divider {
    width: 72mm;
    height: 1.5pt;
    background: linear-gradient(90deg, transparent, #D4A24C, transparent);
    margin: 0 auto 5.5mm auto;
  }
  .cover-location {
    font-size: 11.5pt;
    letter-spacing: 1.8pt;
    color: #E7D6B5;
    font-weight: 600;
    margin: 0 0 2.5mm 0;
  }
  .cover-dept {
    font-size: 9pt;
    color: rgba(247, 242, 231, 0.76);
    margin: 0 0 6mm 0;
  }
  .cover-stratum-box {
    display: inline-block;
    border: 0.7pt solid rgba(212, 162, 76, 0.55);
    background: rgba(212, 162, 76, 0.08);
    padding: 5pt 14pt;
    font-size: 8.5pt;
    color: #F2DFB8;
    letter-spacing: 0.6pt;
    margin-bottom: 5mm;
  }
  .cover-note {
    max-width: 138mm;
    margin: 5mm auto 0 auto;
    border-left: 2pt solid #D4A24C;
    background: rgba(255, 255, 255, 0.04);
    padding: 6pt 10pt;
    text-align: left;
  }
  .cover-note-lbl {
    display: block;
    font-size: 7pt;
    letter-spacing: 1.5pt;
    color: #D4A24C;
    margin-bottom: 2pt;
    font-weight: 700;
  }
  .cover-note p {
    margin: 0;
    font-size: 8.8pt;
    font-style: italic;
    color: #EDE4D3;
  }
  .cover-meta-grid {
    display: table;
    width: 100%;
    border-top: 0.6pt solid rgba(212, 162, 76, 0.35);
    padding-top: 5mm;
    margin-top: 4mm;
  }
  .cover-meta-cell {
    display: table-cell;
    width: 33.33%;
    vertical-align: top;
    padding-right: 4mm;
  }
  .cm-lbl {
    font-size: 6.8pt;
    letter-spacing: 1.4pt;
    text-transform: uppercase;
    color: #D4A24C;
    margin-bottom: 2pt;
  }
  .cm-val {
    font-size: 8.5pt;
    color: #F7F2E7;
    font-weight: 600;
  }
  .cover-bottom-bar {
    margin-top: 4mm;
    padding-top: 3.5mm;
    border-top: 0.5pt solid rgba(247, 242, 231, 0.14);
    font-size: 7.4pt;
    color: rgba(247, 242, 231, 0.62);
    display: flex;
    justify-content: space-between;
  }

  /* ==================== PAGES INTÉRIEURES (PARCHEMIN 1882) ==================== */
  .page-inner {
    background: #F7F2E7;
    color: #1B2026;
    padding: 15mm 16mm 16mm 16mm;
    display: flex;
    flex-direction: column;
  }
  .page-inner::before {
    content: '';
    position: absolute;
    top: 7mm;
    left: 7mm;
    right: 7mm;
    bottom: 7mm;
    border: 0.6pt solid rgba(212, 162, 76, 0.42);
    pointer-events: none;
  }
  .running-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 1pt solid #D4A24C;
    padding-bottom: 3mm;
    margin-bottom: 6mm;
    font-size: 7.4pt;
    letter-spacing: 1.2pt;
    color: #5A5347;
    text-transform: uppercase;
  }
  .rh-sec {
    color: #B53D36;
    font-weight: 700;
  }
  .rh-right {
    font-family: 'Consolas', 'Courier New', monospace;
    color: #2B3038;
    font-weight: 600;
  }
  .page-body {
    flex: 1;
    overflow: hidden;
  }
  .running-footer {
    margin-top: auto;
    padding-top: 3mm;
    border-top: 0.6pt solid rgba(27, 32, 38, 0.2);
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 7.3pt;
    color: #676055;
  }
  .rf-right {
    letter-spacing: 1pt;
    color: #1B2026;
  }

  /* Typographie éditoriale */
  .section-kicker {
    font-size: 7.5pt;
    letter-spacing: 2pt;
    text-transform: uppercase;
    color: #B53D36;
    font-weight: 700;
    margin: 0 0 2mm 0;
  }
  h1.page-title {
    font-family: Georgia, 'Liberation Serif', 'Times New Roman', serif;
    font-size: 19pt;
    line-height: 1.18;
    color: #111418;
    margin: 0 0 3.5mm 0;
    font-weight: 700;
  }
  .lead {
    font-size: 9.8pt;
    color: #363C44;
    margin: 0 0 5mm 0;
    line-height: 1.5;
  }
  h2.sub-title {
    font-family: Georgia, 'Liberation Serif', 'Times New Roman', serif;
    font-size: 12pt;
    color: #111418;
    margin: 4.5mm 0 2.5mm 0;
    padding-bottom: 1.5mm;
    border-bottom: 0.6pt solid rgba(212, 162, 76, 0.55);
  }
  p {
    margin: 0 0 3mm 0;
    text-align: justify;
  }

  /* Blocs éditoriaux */
  .card {
    background: #FFFDF8;
    border: 0.7pt solid #DFD3BC;
    border-radius: 3pt;
    padding: 4.5mm 5mm;
    margin-bottom: 4mm;
  }
  .card-dark {
    background: #14181E;
    color: #F7F2E7;
    border: 0.8pt solid #D4A24C;
    border-radius: 3pt;
    padding: 4.5mm 5.5mm;
    margin-bottom: 4.5mm;
  }
  .card-dark p {
    color: #E7DFD1;
    margin-bottom: 2mm;
  }
  .card-dark .cd-kicker {
    font-size: 7pt;
    letter-spacing: 1.6pt;
    text-transform: uppercase;
    color: #D4A24C;
    font-weight: 700;
    margin-bottom: 2mm;
  }
  .card-dark .cd-title {
    font-family: Georgia, 'Liberation Serif', 'Times New Roman', serif;
    font-size: 13pt;
    color: #FFFFFF;
    margin: 0 0 2mm 0;
    font-weight: 700;
  }
  .callout-carmine {
    background: #FBF1EF;
    border-left: 3pt solid #B53D36;
    padding: 3.5mm 4.5mm;
    margin-bottom: 4mm;
  }
  .callout-gold {
    background: #FBF6E8;
    border-left: 3pt solid #D4A24C;
    padding: 3.5mm 4.5mm;
    margin-bottom: 4mm;
  }
  .callout-title {
    font-size: 8.2pt;
    text-transform: uppercase;
    letter-spacing: 1pt;
    font-weight: 700;
    color: #111418;
    margin-bottom: 1.5mm;
  }
  .callout-carmine .callout-title {
    color: #8F2A24;
  }
  .callout-gold .callout-title {
    color: #8C641D;
  }
  .callout-carmine p, .callout-gold p {
    margin: 0 0 1.5mm 0;
    font-size: 9pt;
  }
  .callout-carmine p:last-child, .callout-gold p:last-child {
    margin-bottom: 0;
  }

  /* Grilles */
  .grid-2 {
    display: flex;
    gap: 4.5mm;
    margin-bottom: 4mm;
  }
  .col-half {
    flex: 1;
  }
  .morph-grid {
    display: flex;
    gap: 3.5mm;
    margin: 3mm 0 4.5mm 0;
  }
  .morph-box {
    flex: 1;
    background: #FFFDF8;
    border: 0.8pt solid #D4A24C;
    border-top: 2.5pt solid #14181E;
    padding: 3.5mm 4mm;
    border-radius: 2pt;
  }
  .morph-seg {
    font-family: Georgia, 'Liberation Serif', 'Times New Roman', serif;
    font-size: 13pt;
    font-weight: 700;
    color: #B53D36;
    margin-bottom: 1mm;
  }
  .morph-role {
    font-size: 7.4pt;
    text-transform: uppercase;
    letter-spacing: 0.8pt;
    color: #111418;
    font-weight: 700;
    margin-bottom: 1.5mm;
  }
  .morph-desc {
    font-size: 8.5pt;
    color: #424852;
    line-height: 1.38;
  }
  .tag-pill {
    display: inline-block;
    background: #EFE6D3;
    border: 0.6pt solid #CBB994;
    color: #362E22;
    font-size: 7.8pt;
    padding: 2pt 7pt;
    border-radius: 2pt;
    margin-right: 4pt;
    margin-bottom: 3pt;
    font-weight: 600;
  }

  /* Variantes 1882 */
  .variant-grid {
    display: flex;
    flex-wrap: wrap;
    gap: 3mm;
    margin: 3mm 0 4.5mm 0;
  }
  .variant-card {
    width: 31.4%;
    background: #FFFDF8;
    border: 0.7pt solid #D9CCB3;
    border-radius: 2.5pt;
    padding: 2.8mm 3.5mm;
    display: flex;
    align-items: center;
    gap: 2.5mm;
  }
  .variant-primary {
    background: #14181E;
    border-color: #D4A24C;
    color: #F7F2E7;
  }
  .v-num {
    font-family: 'Consolas', 'Courier New', monospace;
    font-size: 7.5pt;
    color: #B53D36;
    font-weight: 700;
  }
  .variant-primary .v-num {
    color: #D4A24C;
  }
  .v-text {
    font-family: Georgia, 'Liberation Serif', 'Times New Roman', serif;
    font-size: 10.5pt;
    font-weight: 700;
  }

  /* Tableaux */
  table.arch-table {
    width: 100%;
    border-collapse: collapse;
    margin: 2.5mm 0 4mm 0;
    font-size: 8.6pt;
  }
  table.arch-table th {
    background: #14181E;
    color: #F2DFB8;
    text-align: left;
    padding: 2.5mm 3mm;
    font-size: 7.5pt;
    letter-spacing: 0.7pt;
    text-transform: uppercase;
    border: 0.6pt solid #14181E;
  }
  table.arch-table td {
    background: #FFFDF8;
    padding: 2.3mm 3mm;
    border: 0.6pt solid #D9CCB3;
    vertical-align: top;
    line-height: 1.38;
  }
  table.arch-table tr:nth-child(even) td {
    background: #FAF5EA;
  }

  /* Étapes numérotées */
  .step-item {
    display: flex;
    gap: 3.5mm;
    margin-bottom: 3.2mm;
    background: #FFFDF8;
    border: 0.6pt solid #DFD3BC;
    border-radius: 2.5pt;
    padding: 3mm 4mm;
  }
  .step-num {
    width: 7mm;
    height: 7mm;
    min-width: 7mm;
    border-radius: 50%;
    background: #14181E;
    color: #D4A24C;
    font-weight: 700;
    font-size: 8.5pt;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-top: 0.5mm;
  }
  .step-content h3 {
    margin: 0 0 1mm 0;
    font-size: 9.4pt;
    color: #111418;
  }
  .step-content p {
    margin: 0;
    font-size: 8.6pt;
    color: #3A4049;
    line-height: 1.42;
  }

  /* Glossaire compact */
  .gloss-grid {
    display: flex;
    flex-wrap: wrap;
    gap: 3mm;
    margin-top: 2mm;
  }
  .gloss-item {
    width: 48.2%;
    background: #FFFDF8;
    border: 0.6pt solid #DFD3BC;
    padding: 2.8mm 3.5mm;
    border-radius: 2pt;
  }
  .gloss-term {
    font-weight: 700;
    color: #B53D36;
    font-size: 8.6pt;
    margin-bottom: 1mm;
  }
  .gloss-def {
    font-size: 8.1pt;
    color: #3A4049;
    line-height: 1.38;
  }

  /* Variantes compactes pour pages denses (Pages 3 & 5) */
  .dense-page .running-header {
    margin-bottom: 4.5mm;
  }
  .dense-page h1.page-title {
    font-size: 17.5pt;
    margin-bottom: 2.8mm;
  }
  .dense-page h2.sub-title {
    font-size: 11.2pt;
    margin: 3mm 0 2mm 0;
  }
  .dense-page .card-dark {
    padding: 3.4mm 4.8mm;
    margin-bottom: 3.2mm;
  }
  .dense-page .card-dark .cd-title {
    font-size: 12pt;
    margin-bottom: 1.4mm;
  }
  .dense-page .card {
    padding: 3.2mm 4.4mm;
    margin-bottom: 3mm;
  }
  .dense-page .card p {
    font-size: 9pt;
    line-height: 1.4;
    margin-bottom: 2mm;
  }
  .dense-page .morph-grid {
    margin: 2mm 0 3mm 0;
  }
  .dense-page .morph-box {
    padding: 2.6mm 3.4mm;
  }
  .dense-page .morph-seg {
    font-size: 11.8pt;
  }
  .dense-page .callout-gold,
  .dense-page .callout-carmine {
    padding: 2.8mm 4mm;
    margin-bottom: 3mm;
  }
  .dense-page .callout-gold p,
  .dense-page .callout-carmine p {
    font-size: 8.5pt;
    line-height: 1.38;
  }
  .dense-page .grid-2 {
    margin-bottom: 3mm;
  }
  .dense-page table.arch-table {
    margin: 2mm 0 3mm 0;
    font-size: 8.2pt;
  }
  .dense-page table.arch-table th {
    padding: 2mm 2.8mm;
  }
  .dense-page table.arch-table td {
    padding: 1.8mm 2.8mm;
    line-height: 1.34;
  }

  /* Arbre généalogique Page 9 */
  .tree-wrapper {
    background: #FFFDF8;
    border: 0.8pt solid #D4A24C;
    padding: 3.8mm 4mm 4mm 4mm;
    margin-bottom: 4mm;
  }
  .tree-header-row {
    display: flex;
    gap: 3mm;
    margin-bottom: 2.2mm;
    border-bottom: 0.5pt solid rgba(212, 162, 76, 0.45);
    padding-bottom: 1.6mm;
  }
  .tree-header-cell {
    flex: 1;
    text-align: center;
    font-size: 6.8pt;
    text-transform: uppercase;
    letter-spacing: 0.8pt;
    color: #B53D36;
    font-weight: 700;
  }
  .tree-cols {
    display: flex;
    gap: 3mm;
    align-items: stretch;
  }
  .tree-col {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: space-around;
    gap: 2.2mm;
  }
  .tree-box {
    border: 0.7pt solid #8E826C;
    background: #FCF9F2;
    padding: 2mm 2.5mm;
    min-height: 12.5mm;
    border-radius: 2pt;
  }
  .tree-box.root-box {
    border: 1.2pt solid #14181E;
    background: #F4EAD3;
    min-height: 24mm;
  }
  .tb-lbl {
    font-size: 6.3pt;
    text-transform: uppercase;
    color: #6B6151;
    letter-spacing: 0.6pt;
    margin-bottom: 1mm;
  }
  .tb-line {
    border-bottom: 0.5pt dotted #ABA08C;
    height: 3.6mm;
    margin-bottom: 1mm;
    font-size: 7.5pt;
    color: #111418;
    font-weight: 600;
  }
  .tb-line-sm {
    border-bottom: 0.5pt dotted #ABA08C;
    height: 3.1mm;
    margin-bottom: 0.8mm;
  }
  table.worksheet-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 7.8pt;
  }
  table.worksheet-table th {
    background: #14181E;
    color: #F2DFB8;
    padding: 2mm 2.2mm;
    text-align: left;
    font-size: 7pt;
    letter-spacing: 0.5pt;
    text-transform: uppercase;
    border: 0.6pt solid #14181E;
  }
  table.worksheet-table td {
    height: 8.8mm;
    background: #FFFDF8;
    border: 0.6pt solid #CBBBA0;
    padding: 1.5mm 2mm;
    color: #6B6151;
  }

  /* Page 10 Répertoire */
  .dir-item {
    background: #FFFDF8;
    border: 0.6pt solid #DFD3BC;
    border-left: 2.5pt solid #14181E;
    padding: 2.8mm 4mm;
    margin-bottom: 2.8mm;
  }
  .dir-name {
    font-weight: 700;
    color: #111418;
    font-size: 9pt;
    margin-bottom: 0.8mm;
  }
  .dir-url {
    font-family: 'Consolas', 'Courier New', monospace;
    font-size: 7.8pt;
    color: #B53D36;
    margin-bottom: 1mm;
  }
  .dir-desc {
    font-size: 8.2pt;
    color: #3E444D;
    margin: 0;
  }
  .colophon-box {
    background: #14181E;
    color: #E7DFD1;
    border: 0.8pt solid #D4A24C;
    padding: 4.5mm 5.5mm;
    margin-top: 4mm;
    border-radius: 2.5pt;
  }
  .colophon-box h3 {
    font-family: Georgia, 'Liberation Serif', 'Times New Roman', serif;
    color: #D4A24C;
    margin: 0 0 2mm 0;
    font-size: 10.5pt;
  }
  .colophon-box p {
    font-size: 8.1pt;
    margin: 0 0 1.8mm 0;
    line-height: 1.44;
    color: #DED5C4;
  }
  .colophon-box p:last-child {
    margin-bottom: 0;
  }
</style>
</head>
<body>

<!-- ==================== PAGE 1 : COUVERTURE ==================== -->
<section class="page page-cover">
  <div class="cover-frame">
    <div class="cover-inner-frame">
      <div class="cover-top">
        <div class="cover-brand">Origines d’Algérie · Archives &amp; Onomastique</div>
        <div class="cover-ref">RÉF. ${escapeHtml(analysis.archiveCode)}</div>
      </div>

      <div class="cover-center">
        <div class="cover-emblem">
          <svg viewBox="0 0 100 100" width="68" height="68" xmlns="http://www.w3.org/2000/svg">
            <polygon points="50,4 63,20 83,17 80,37 96,50 80,63 83,83 63,80 50,96 37,80 17,83 20,63 4,50 20,37 17,17 37,20" fill="none" stroke="#D4A24C" stroke-width="1.8"/>
            <rect x="26" y="26" width="48" height="48" fill="none" stroke="#D4A24C" stroke-width="1.1" transform="rotate(45 50 50)"/>
            <circle cx="50" cy="50" r="16" fill="rgba(181,61,54,0.22)" stroke="#D4A24C" stroke-width="1.4"/>
            <text x="50" y="54" text-anchor="middle" fill="#F7F2E7" font-family="Georgia, serif" font-size="11" font-weight="bold">1882</text>
          </svg>
        </div>

        <div class="cover-kicker">Dossier Historique, Onomastique &amp; Guide d’Archives</div>
        <div class="cover-prefix">DOSSIER PATRONYMIQUE :</div>
        <h1 class="cover-surname">${escapeHtml(analysis.surnameUpper)}</h1>
        <div class="cover-divider"></div>

        <div class="cover-location">${escapeHtml(locationLine)}</div>
        <div class="cover-dept">${escapeHtml(wilaya.dept1882)}</div>

        <div class="cover-stratum-box">${escapeHtml(badge.label)}</div>
        ${familyNoteCover}
      </div>

      <div>
        <div class="cover-meta-grid">
          <div class="cover-meta-cell">
            <div class="cm-lbl">Date d’édition</div>
            <div class="cm-val">${escapeHtml(analysis.generatedDateFr)}</div>
          </div>
          <div class="cover-meta-cell">
            <div class="cm-lbl">Aire culturelle</div>
            <div class="cm-val">${escapeHtml(wilaya.culturalRegion)}</div>
          </div>
          <div class="cover-meta-cell">
            <div class="cm-lbl">Format du dossier</div>
            <div class="cm-val">10 pages A4 · Prêt à imprimer</div>
          </div>
        </div>
        <div class="cover-bottom-bar">
          <span>Collection Éditoriale @OriginesdAlgérie</span>
          <span>Loi du 23 mars 1882 · ANOM Aix-en-Provence · APC &amp; SCEC</span>
        </div>
      </div>
    </div>
  </div>
</section>

<!-- ==================== PAGE 2 : AVANT-PROPOS & MÉTHODOLOGIE ==================== -->
<section class="page page-inner">
  ${p2.header}
  <div class="page-body">
    <div class="section-kicker">Chapitre 01 · Cadre scientifique</div>
    <h1 class="page-title">Avant-Propos &amp; Note Méthodologique</h1>
    <p class="lead">
      Ce dossier personnalisé a été conçu pour éclairer l’histoire linguistique, territoriale et archivistique du patronyme
      <strong>${escapeHtml(analysis.surname)}</strong> en lien avec la wilaya de <strong>${escapeHtml(wilaya.name)} (${escapeHtml(wilaya.code)})</strong>,
      et vous fournir une feuille de route concrète pour consulter les registres officiels algériens et français.
    </p>

    <div class="callout-carmine">
      <div class="callout-title">Rigueur historique : ce que ce dossier est — et ce qu’il n’est pas</div>
      <p>
        <strong>Distinction indispensable entre onomastique et généalogie biologique :</strong> en Algérie, la majorité des noms de famille
        héréditaires ont été fixés administrativement par la <em>Loi du 23 mars 1882 sur l’état civil des indigènes musulmans</em>.
        Un patronyme reflète donc une <strong>strate linguistique, un titre, un métier, un prénom d’ancêtre ou un surnom local</strong>,
        et non une preuve génétique automatique.
      </p>
      <p>
        <strong>Zéro ancêtre inventé :</strong> par respect pour votre histoire familiale et pour la déontologie historique,
        ce dossier ne fabrique aucun arbre fictif et n’attribue aucun ascendant non vérifié. Son objectif est de vous donner les
        clés savantes et les démarches exactes (ANOM, APC, Consulat, Nantes) pour retrouver vos propres actes authentiques.
      </p>
    </div>

    <div class="grid-2">
      <div class="col-half card">
        <div class="callout-title" style="color:#14181E;">Contenu de votre dossier (10 pages)</div>
        <p style="font-size:8.7pt; margin-bottom:1.8mm;"><strong>Pages 3–4 :</strong> Décomposition morphologique du nom <em>${escapeHtml(analysis.surname)}</em>, strate historique et 9 variantes orthographiques de 1882.</p>
        <p style="font-size:8.7pt; margin-bottom:1.8mm;"><strong>Pages 5–6 :</strong> Mémoire historique de la wilaya de ${escapeHtml(wilaya.name)} et mécanisme exact de la Loi du 23 mars 1882 dans votre département d’archives.</p>
        <p style="font-size:8.7pt; margin-bottom:0;"><strong>Pages 7–10 :</strong> Protocole pas à pas sur ANOM, demande d’acte 12S / SCEC Nantes, arbre imprimable sur 4 générations et répertoire vérifié.</p>
      </div>
      <div class="col-half card">
        <div class="callout-title" style="color:#14181E;">Pourquoi les archives algériennes déroutent</div>
        <p style="font-size:8.7pt; margin-bottom:1.8mm;"><strong>1. Rupture du système de filiation :</strong> passage du nom dynamique (<em>Untel ben Untel</em>) au patronyme fixe européen après 1882.</p>
        <p style="font-size:8.7pt; margin-bottom:1.8mm;"><strong>2. Instabilité orthographique :</strong> un même ancêtre peut apparaître sous 3 ou 4 graphies françaises différentes entre 1860 et 1930.</p>
        <p style="font-size:8.7pt; margin-bottom:0;"><strong>3. Double localisation des fonds :</strong> archives conservées à la fois en Algérie (APC/Wilayas) et en France (ANOM Aix-en-Provence &amp; SCEC Nantes).</p>
      </div>
    </div>

    <h2 class="sub-title">Glossaire essentiel des archives algériennes (1830–1962)</h2>
    <div class="gloss-grid">
      <div class="gloss-item">
        <div class="gloss-term">Registre Matrice (Loi de 1882)</div>
        <div class="gloss-def">Grand registre dressé par le commissaire enquêteur lors de l’attribution officielle des patronymes. Il consigne l’ancien nom arabe/amazigh, le nouveau nom français et la composition du foyer.</div>
      </div>
      <div class="gloss-item">
        <div class="gloss-term">Commune mixte &amp; Douar</div>
        <div class="gloss-def">Circonscription rurale regroupant plusieurs <em>douars</em> (territoires villageois ou tribaux). Connaître le nom du douar ou de la fraction est souvent la clé décisive sur ANOM.</div>
      </div>
      <div class="gloss-item">
        <div class="gloss-term">ANOM (Aix-en-Provence)</div>
        <div class="gloss-def">Archives Nationales d’Outre-Mer. Conservent les doubles microfilmés et numérisés de l’état civil d’Algérie coloniale (principalement jusqu’en 1904–1907 en ligne) et les fonds préfectoraux.</div>
      </div>
      <div class="gloss-item">
        <div class="gloss-term">Extrait 12S &amp; SCEC Nantes</div>
        <div class="gloss-def">L’acte <strong>12S</strong> est l’extrait de naissance sécurisé délivré par l’APC en Algérie (ou le Consulat). Le <strong>SCEC de Nantes</strong> gère l’état civil des personnes de nationalité française nées en Algérie avant 1962.</div>
      </div>
    </div>
  </div>
  ${p2.footer}
</section>

<!-- ==================== PAGE 3 : ANALYSE ONOMASTIQUE ==================== -->
<section class="page page-inner dense-page">
  ${p3.header}
  <div class="page-body">
    <div class="section-kicker">Chapitre 02 · Étude linguistique &amp; historique</div>
    <h1 class="page-title">Analyse Onomastique : « ${escapeHtml(analysis.surname)} »</h1>

    <div class="card-dark">
      <div class="cd-kicker">${escapeHtml(badge.label)}</div>
      <div class="cd-title">${escapeHtml(analysis.originTitle)}</div>
      <p style="margin-bottom:0;">
        <strong>Strate principale identifiée :</strong> ${escapeHtml(analysis.stratum)}
      </p>
    </div>

    <h2 class="sub-title">Décomposition morphologique du patronyme</h2>
    <div class="morph-grid">
      ${morphologyCards}
    </div>

    <div class="card">
      <div class="callout-title" style="color:#B53D36;">Étymologie &amp; signification historique</div>
      <p>${escapeHtml(analysis.etymology)}</p>
      <p style="margin-bottom:0;"><strong>Structure et fixation :</strong> ${escapeHtml(analysis.morphologyNotes)}</p>
    </div>

    <div class="card">
      <div class="callout-title" style="color:#14181E;">Ancrage socio-historique en Algérie</div>
      <p>${escapeHtml(analysis.historicalContext)}</p>
      <div style="margin-top:2.5mm;">
        <span style="font-size:8pt; font-weight:700; color:#5A5347; margin-right:5pt;">INFLUENCES CROISÉES :</span>
        ${influencesTags}
      </div>
    </div>

    ${extraNotesHtml}

    <div class="callout-carmine" style="margin-bottom:0;">
      <div class="callout-title">Point de vigilance onomastique</div>
      <p>${escapeHtml(analysis.scholarlyNotice)}</p>
    </div>
  </div>
  ${p3.footer}
</section>

<!-- ==================== PAGE 4 : VARIANTES ORTHOGRAPHIQUES 1882 ==================== -->
<section class="page page-inner">
  ${p4.header}
  <div class="page-body">
    <div class="section-kicker">Chapitre 03 · Paléographie &amp; translittération</div>
    <h1 class="page-title">Variantes Orthographiques de 1882</h1>
    <p class="lead">
      La principale cause d’échec lors d’une recherche sur les archives algériennes n’est pas l’absence d’actes, mais
      <strong>l’écart d’orthographe</strong> entre la graphie actuelle de votre carte d’identité et celle notée à la plume
      par les greffiers français entre 1850 et 1910.
    </p>

    <h2 class="sub-title">Matrice personnalisée des variantes à tester pour « ${escapeHtml(analysis.surname)} »</h2>
    <div class="variant-grid">
      ${variantPills}
    </div>

    <p style="font-size:8.8pt; color:#424852; margin-bottom:4mm;">
      <strong>Conseil de saisie :</strong> sur les moteurs de recherche (ANOM, tables décennales, index de recensement),
      testez systématiquement les formes soudées et séparées (ex. « ${escapeHtml(surnameQueryExample)} »), ainsi que la racine
      seule sans article ni préfixe lorsque les résultats semblent vides.
    </p>

    <h2 class="sub-title">Grille des glissements phonétiques typiques des greffiers (1882–1930)</h2>
    <table class="arch-table">
      <thead>
        <tr>
          <th style="width:22%;">Phénomène</th>
          <th style="width:28%;">Exemples d’alternances</th>
          <th style="width:50%;">Explication archivistique &amp; réflexe de recherche</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>Soudure / séparation</strong></td>
          <td>Elbey / El Bey / El-Bey<br/>Benali / Ben Ali / Ben-Ali</td>
          <td>Avant l’informatisation, l’espace et le trait d’union variaient d’un officier d’état civil à l’autre, parfois entre deux frères.</td>
        </tr>
        <tr>
          <td><strong>Voyelles finales</strong></td>
          <td>-ey / -ei / -aï / -ay<br/>-i / -y / -ie</td>
          <td>Les diphtongues arabes et turques (<em>bey, aïssa, qadi</em>) étaient transcrites à l’oreille selon les habitudes du scribe.</td>
        </tr>
        <tr>
          <td><strong>Consonnes arabes &amp; amazighes</strong></td>
          <td>K / Q / C · Dj / J / G<br/>Kh / K · Ch / Sh</td>
          <td>Les lettres <em>qāf</em> (ق), <em>khā’</em> (خ) ou <em>jīm</em> (ج) n’ayant pas d’équivalent unique en français, tester les deux graphies.</td>
        </tr>
        <tr>
          <td><strong>Préfixes omis</strong></td>
          <td>El-, Al-, Aït-, Ath-, Ben-, Ou-</td>
          <td>Dans les tables alphabétiques anciennes, un nom commençant par « El- » ou « Ben- » est parfois classé à la lettre de la racine.</td>
        </tr>
        <tr>
          <td><strong>Redoublement de lettres</strong></td>
          <td>Ben / Benn · Ali / Alli<br/>Mekki / Meki · Sidi / Siddi</td>
          <td>La gémination arabe (<em>chadda</em>) était tantôt doublée en français, tantôt simplifiée à une seule consonne.</td>
        </tr>
      </tbody>
    </table>

    <div class="callout-gold" style="margin-bottom:0;">
      <div class="callout-title">Piège fréquent des registres antérieurs à 1882</div>
      <p>
        Pour tout acte antérieur à la fixation patronymique (années 1840–1885), le nom de famille moderne peut ne pas encore figurer en tête de ligne.
        L’individu y est souvent inscrit sous la forme <strong>« Prénom + ben + Prénom du père »</strong> (ou <em>bent</em> pour une femme),
        suivi de son métier, de son quartier ou de son douar. Relevez toujours les prénoms des témoins et de la mère !
      </p>
    </div>
  </div>
  ${p4.footer}
</section>

<!-- ==================== PAGE 5 : PROFIL HISTORIQUE DE LA WILAYA ==================== -->
<section class="page page-inner dense-page">
  ${p5.header}
  <div class="page-body">
    <div class="section-kicker">Chapitre 04 · Géographie &amp; histoire régionale</div>
    <h1 class="page-title">Territoire : ${escapeHtml(wilaya.code)} · ${escapeHtml(wilaya.name)}</h1>

    <div class="card-dark">
      <div class="cd-kicker">AIRE CULTURELLE &amp; HISTORIQUE</div>
      <div class="cd-title">${escapeHtml(wilaya.culturalRegion)}</div>
      <p style="margin-bottom:0;">
        <strong>Rattachement colonial (1882) :</strong> ${escapeHtml(wilaya.dept1882)}<br/>
        <strong>Point d’ancrage renseigné :</strong> ${escapeHtml(analysis.commune)}
      </p>
    </div>

    <div class="card">
      <div class="callout-title" style="color:#B53D36;">Synthèse historique du territoire</div>
      <p>${escapeHtml(wilaya.historicalHighlights)}</p>
      <p style="margin-bottom:0;">
        Comprendre l’histoire longue de la wilaya de <strong>${escapeHtml(wilaya.name)}</strong> éclaire directement la formation
        des noms de famille locaux : les strates amazighes ancestrales, les dynamiques dynastiques médiévales, l’organisation
        des beyliks sous la Régence d’Alger (1516–1830), les accueils de familles andalouses et les mobilités rurales ou urbaines
        du XIXe siècle ont façonné un paysage onomastique propre à cette région.
      </p>
    </div>

    <div class="grid-2">
      <div class="col-half card">
        <div class="callout-title" style="color:#14181E;">Administration de 1882 sur ce secteur</div>
        <p style="font-size:8.8pt; margin-bottom:0;">${escapeHtml(wilaya.communeType1882)}</p>
      </div>
      <div class="col-half card">
        <div class="callout-title" style="color:#14181E;">Spécificité des archives locales</div>
        <p style="font-size:8.8pt; margin-bottom:0;">${escapeHtml(wilaya.localArchivesNote)}</p>
      </div>
    </div>

    <h2 class="sub-title">Les 4 strates de peuplement &amp; d’influence dans l’histoire algérienne</h2>
    <table class="arch-table">
      <thead>
        <tr>
          <th style="width:24%;">Strate historique</th>
          <th style="width:24%;">Période clé</th>
          <th style="width:52%;">Empreinte typique sur les patronymes &amp; territoires</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>1. Socle Amazigh</strong></td>
          <td>Antiquité → Aujourd’hui</td>
          <td>Préfixes <em>Aït / Ath / Ou-</em>, racines <em>Amokrane, Meziane, Ighil, Tizi</em> ; confédérations montagnardes, oasiennes et hautes plaines.</td>
        </tr>
        <tr>
          <td><strong>2. Apports Arabes &amp; Confrériques</strong></td>
          <td>VIIe–XIXe siècles</td>
          <td>Filiations <em>Ben / Bel / Ouled</em>, titres savants (<em>Cherif, Taleb, Merabet, Hadj</em>) et nisbas de villes ou de tribus.</td>
        </tr>
        <tr>
          <td><strong>3. Apports Andalous &amp; Morisques</strong></td>
          <td>XVe–XVIIe siècles</td>
          <td>Nisbas d’Al-Andalus (<em>Andaloussi, Qortobi</em>) et familles citadines des villes-refuges (Alger, Blida, Cherchell, Tlemcen, Nedroma, Béjaïa, Constantine).</td>
        </tr>
        <tr>
          <td><strong>4. Régence d’Alger (Ottoman)</strong></td>
          <td>1516–1830</td>
          <td>Titres et corporations (<em>Elbey/Bey, Khodja, Khaznadji, Chaouch, Raïs, Kara-, -dji</em>), lignées kouloughlies des capitales beylicales et garnisons.</td>
        </tr>
      </tbody>
    </table>

    <div class="callout-gold" style="margin-bottom:0;">
      <div class="callout-title">Piste ANOM spécifique pour ${escapeHtml(wilaya.name)}</div>
      <p>${escapeHtml(wilaya.anomPath)}</p>
    </div>
  </div>
  ${p5.footer}
</section>

<!-- ==================== PAGE 6 : LOI DU 23 MARS 1882 ==================== -->
<section class="page page-inner">
  ${p6.header}
  <div class="page-body">
    <div class="section-kicker">Chapitre 05 · Histoire administrative</div>
    <h1 class="page-title">La Loi du 23 mars 1882 dans votre Département</h1>
    <p class="lead">
      Votée par le Parlement français le <strong>23 mars 1882</strong>, la loi relative à la constitution de l’état civil des
      indigènes musulmans d’Algérie a bouleversé la transmission des noms. En comprendre les rouages évite les contresens
      fréquents lors de la lecture des vieux actes.
    </p>

    <div class="grid-2">
      <div class="col-half card">
        <div class="callout-title" style="color:#B53D36;">Avant 1882 : la chaîne filiative</div>
        <p style="font-size:8.7pt; margin-bottom:2mm;">
          Dans la tradition algérienne, une personne se désignait par son prénom, celui de son père et parfois de son grand-père
          (<em>Mohamed ben Ali ben Ahmed</em>), complété par un surnom (<em>laqab</em>), un métier, un titre (<em>Elbey, Khodja, Hadj</em>)
          ou un clan (<em>Aït / Ouled</em>).
        </p>
        <p style="font-size:8.7pt; margin-bottom:0;">
          Il n’existait pas de patronyme fixe obligatoire au sens du Code civil européen, hormis dans certaines grandes lignées citadines ou savantes.
        </p>
      </div>
      <div class="col-half card">
        <div class="callout-title" style="color:#14181E;">Après 1882 : le Registre Matrice</div>
        <p style="font-size:8.7pt; margin-bottom:2mm;">
          Dans chaque commune ou douar du <strong>${escapeHtml(wilaya.dept1882)}</strong>, un <em>commissaire enquêteur</em>
          assisté d’un interprète recensait les chefs de famille, dressait un arbre sommaire et attribuait un nom patronymique définitif.
        </p>
        <p style="font-size:8.7pt; margin-bottom:0;">
          Chaque foyer recevait une carte d’identité d’état civil portant le nouveau nom, et le <strong>Registre Matrice</strong>
          conservait la correspondance avec l’ancienne désignation.
        </p>
      </div>
    </div>

    <h2 class="sub-title">Communes de plein exercice vs. Communes mixtes : quel impact ?</h2>
    <table class="arch-table">
      <thead>
        <tr>
          <th style="width:26%;">Type de circonscription</th>
          <th style="width:37%;">Fonctionnement (1882–1956)</th>
          <th style="width:37%;">Conséquence pour vos archives</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>Commune de plein exercice</strong><br/><span style="font-size:7.6pt;color:#666;">(Villes &amp; bourgs côtiers/centres)</span></td>
          <td>Mairie civile de type métropolitain ; l’état civil indigène est tenu en registres séparés (souvent dès les années 1840–1875 dans les grandes villes comme Alger, Oran, Constantine).</td>
          <td>Registres généralement bien conservés et largement numérisés sur ANOM jusqu’en 1904–1907. Recherche directe par nom de ville.</td>
        </tr>
        <tr>
          <td><strong>Commune mixte</strong><br/><span style="font-size:7.6pt;color:#666;">(Campagnes, montagnes, douars)</span></td>
          <td>Dirigée par un administrateur des services civils assisté de caïds et d’adjoints indigènes, regroupant plusieurs douars ruraux.</td>
          <td>Les actes sont classés au nom de la <strong>commune mixte</strong> (souvent disparue aujourd’hui) ou du <strong>douar</strong>. Toujours vérifier l’ancien nom colonial.</td>
        </tr>
        <tr>
          <td><strong>Territoires du Sud</strong><br/><span style="font-size:7.6pt;color:#666;">(Oasis, steppe, Sahara)</span></td>
          <td>Administration militaire (cercles et annexes) instaurée plus tardivement, réorganisée en 1902.</td>
          <td>Application très progressive de la loi de 1882 ; les premiers actes civils datent souvent de 1900–1935 selon les oasis.</td>
        </tr>
      </tbody>
    </table>

    <div class="callout-carmine" style="margin-bottom:0;">
      <div class="callout-title">Pourquoi deux frères ou deux cousins portent parfois des noms différents ?</div>
      <p>
        Lors des opérations de 1882–1900, l’administration cherchait à éviter les homonymies massives au sein d’un même douar.
        Si un oncle, un frère absent lors du passage du commissaire ou une branche résidant dans une commune voisine a été recensé
        séparément, deux rameaux d’une même famille biologique ont pu recevoir deux patronymes distincts — ou deux orthographes
        divergentes du même nom (ex. <em>${escapeHtml(analysis.variants1882[0])}</em> et <em>${escapeHtml(analysis.variants1882[1] || analysis.surname)}</em>).
        Seul le <strong>Registre Matrice</strong> ou l’acte de décès mentionnant les parents permet de reconnecter ces branches.
      </p>
    </div>
  </div>
  ${p6.footer}
</section>

<!-- ==================== PAGE 7 : GUIDE PRATIQUE ANOM ==================== -->
<section class="page page-inner">
  ${p7.header}
  <div class="page-body">
    <div class="section-kicker">Chapitre 06 · Méthode d’enquête en ligne</div>
    <h1 class="page-title">Guide Pas à Pas : ANOM (Aix-en-Provence)</h1>
    <p class="lead">
      Les <strong>Archives Nationales d’Outre-Mer (ANOM)</strong> mettent gratuitement en ligne des millions d’actes d’état civil
      d’Algérie (naissances, mariages, décès antérieurs à 1904–1907). Voici le protocole exact calibré pour
      <strong>${escapeHtml(analysis.surname)}</strong> dans le secteur de <strong>${escapeHtml(wilaya.name)}</strong>.
    </p>

    <div class="step-item">
      <div class="step-num">1</div>
      <div class="step-content">
        <h3>Accéder au portail officiel État Civil de l’ANOM</h3>
        <p>
          Ouvrez <strong>anom.archivesnationales.culture.gouv.fr</strong> → rubrique <em>Instruments de recherche en ligne (IREL)</em>
          → <em>État civil</em> → sélectionnez <strong>Algérie</strong>. L’accès est 100 % gratuit et ne nécessite aucun abonnement payant.
        </p>
      </div>
    </div>

    <div class="step-item">
      <div class="step-num">2</div>
      <div class="step-content">
        <h3>Sélectionner le bon territoire historique (nomenclature coloniale)</h3>
        <p>
          Filtrez sur : <strong>${escapeHtml(wilaya.dept1882)}</strong>.
          Chemin recommandé pour votre wilaya : <em>${escapeHtml(anomPathNoTrailingDot)}</em>.
          Si votre commune actuelle n’apparaît pas, recherchez son nom colonial d’avant 1962 ou la commune mixte de rattachement.
        </p>
      </div>
    </div>

    <div class="step-item">
      <div class="step-num">3</div>
      <div class="step-content">
        <h3>Choisir la série « État civil indigène » ou « Musulman »</h3>
        <p>
          Dans la liste des registres d’une même ville, distinguez bien les registres européens des registres intitulés
          <em>« Indigènes »</em> ou <em>« Musulmans »</em>. Commencez par les <strong>Tables décennales (TD)</strong> (index alphabétiques sur 10 ans)
          afin de repérer rapidement les dates exactes avant d’ouvrir les registres annuels.
        </p>
      </div>
    </div>

    <div class="step-item">
      <div class="step-num">4</div>
      <div class="step-content">
        <h3>Tester systématiquement vos variantes de 1882</h3>
        <p>
          Parcourez les tables aux entrées : <strong>${escapeHtml(analysis.variants1882.slice(0, 6).join(' · '))}</strong>.
          Attention : dans certains registres manuscrits, les noms à particule (<em>El-, Ben-, Aït-</em>) sont classés soit à la lettre du préfixe,
          soit à la lettre initiale de la racine.
        </p>
      </div>
    </div>

    <div class="step-item">
      <div class="step-num">5</div>
      <div class="step-content">
        <h3>Consulter les Registres Matrices &amp; fonds sur place (ou par demande écrite)</h3>
        <p>
          Les <strong>Registres Matrices de 1882</strong> et les actes postérieurs à 1905 ne sont pas tous numérisés en ligne.
          Sur la base <strong>IREL</strong> de l’ANOM, repérez la cote exacte du fonds préfectoral (séries <em>GGA</em> ou <em>Préfecture</em>)
          puis réservez une lecture en salle à Aix-en-Provence ou sollicitez une orientation auprès des archives.
        </p>
      </div>
    </div>

    <div class="callout-gold" style="margin-bottom:0;">
      <div class="callout-title">Astuce de paléographie pour gagner des heures</div>
      <p>
        Lorsque vous trouvez un acte de mariage ou de décès sur ANOM, <strong>notez immédiatement les 6 informations clés</strong> :
        (1) numéro d’acte et date, (2) orthographe exacte du nom et des prénoms, (3) âge approximatif (« présumé né vers… »),
        (4) noms et prénoms du père ET de la mère, (5) quartier, douar ou fraction, (6) noms et liens de parenté des témoins.
      </p>
    </div>
  </div>
  ${p7.footer}
</section>

<!-- ==================== PAGE 8 : APC, CONSULAT 12S & SCEC NANTES ==================== -->
<section class="page page-inner">
  ${p8.header}
  <div class="page-body">
    <div class="section-kicker">Chapitre 07 · Démarches officielles post-1905</div>
    <h1 class="page-title">Acte 12S, APC, Consulat &amp; SCEC de Nantes</h1>
    <p class="lead">
      Pour les générations nées au XXe siècle (entre 1905 et aujourd’hui), les registres ne sont plus en libre accès en ligne en raison
      des délais légaux de protection de la vie privée. Voici les <strong>trois voies officielles</strong> à mobiliser selon votre situation.
    </p>

    <div class="card">
      <div class="callout-title" style="color:#B53D36;">Voie 1 · État civil algérien — APC (Commune) &amp; Consulat d’Algérie (Acte 12S)</div>
      <p style="font-size:8.8pt; margin-bottom:2mm;">
        Les registres originaux d’état civil sont conservés dans les mairies algériennes (<strong>APC — Assemblée Populaire Communale</strong>)
        et reliés au Registre National Automatisé de l’État Civil (RNAEC).
      </p>
      <p style="font-size:8.8pt; margin-bottom:2mm;">
        <strong>Quels documents demander ?</strong> L’<strong>Extrait d’acte de naissance n° 12</strong> (ou <strong>12S</strong> sécurisé pour les ressortissants)
        et surtout la <strong>copie intégrale d’acte de naissance ou de mariage</strong> des parents et grands-parents (seule la copie intégrale
        comporte la filiation complète et les mentions marginales).
      </p>
      <p style="font-size:8.8pt; margin-bottom:0;">
        <strong>Comment procéder depuis la France / Belgique / Suisse / Canada ?</strong> Renseignez-vous auprès de votre Consulat d’Algérie
        (avec livret de famille, pièce d’identité et justificatif de filiation directe) ou mandatez un proche en ligne directe auprès de l’APC
        de la commune de naissance dans la wilaya de <strong>${escapeHtml(wilaya.name)}</strong>.
      </p>
    </div>

    <div class="card">
      <div class="callout-title" style="color:#14181E;">Voie 2 · Service Central d’État Civil de Nantes (SCEC — France Diplomatie)</div>
      <p style="font-size:8.8pt; margin-bottom:2mm;">
        Si l’un de vos parents ou grands-parents nés en Algérie avant le 3 juillet 1962 <strong>possédait ou a conservé la nationalité française</strong>
        (ou a souscrit une déclaration de reconnaissance), son acte d’état civil a été reconstitué ou transcrit au <strong>SCEC de Nantes</strong>.
      </p>
      <p style="font-size:8.8pt; margin-bottom:0;">
        <strong>Démarche gratuite 100 % officielle :</strong> rendez-vous sur <strong>service-public.fr</strong> (rubrique <em>Demande d’acte de naissance :
        copie intégrale ou extrait — naissance à l’étranger</em>). Ne payez jamais d’intermédiaire commercial pour un acte d’état civil : la délivrance publique est gratuite.
      </p>
    </div>

    <div class="card">
      <div class="callout-title" style="color:#14181E;">Voie 3 · Archives complémentaires souvent oubliées (très efficaces !)</div>
      <table class="arch-table" style="margin:1.5mm 0 0 0;">
        <thead>
          <tr>
            <th style="width:28%;">Source officielle</th>
            <th style="width:72%;">Ce qu’elle permet de débloquer quand l’état civil bloque</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Livret de famille &amp; papiers anciens</strong></td>
            <td>Actes de mariage religieux (<em>fatiha</em> transcrite), anciens passeports, cartes d’identité, fiches de paie ou dossiers de retraite (CNAV) indiquant la commune exacte et le numéro d’acte.</td>
          </tr>
          <tr>
            <td><strong>SHD Vincennes / Pau (CAPM)</strong></td>
            <td>Dossiers militaires (conscription, tirailleurs, Première et Seconde Guerres mondiales) : fiches matricules comportant signalement, filiation complète et village exact !</td>
          </tr>
          <tr>
            <td><strong>Gallica (BnF) &amp; Presse coloniale</strong></td>
            <td>Recherche plein texte dans les journaux algériens (1840–1960), bulletins officiels, annuaires commerciaux et listes d’élus ou notables portant le nom <em>${escapeHtml(analysis.surname)}</em>.</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="callout-carmine" style="margin-bottom:0;">
      <div class="callout-title">Règle d’or de l’enquêteur familial</div>
      <p>
        Remontez toujours <strong>une génération à la fois</strong>, du plus récent (vos parents) vers le plus ancien (1882).
        Ne sautez jamais directement au XIXe siècle sans avoir sécurisé les prénoms exacts des grands-parents : c’est l’erreur n° 1 qui mène sur des homonymes.
      </p>
    </div>
  </div>
  ${p8.footer}
</section>

<!-- ==================== PAGE 9 : CAHIER & ARBRE FAMILIAL 4 GÉNÉRATIONS ==================== -->
<section class="page page-inner">
  ${p9.header}
  <div class="page-body">
    <div class="section-kicker">Chapitre 08 · Planche de travail imprimable</div>
    <h1 class="page-title">Arbre &amp; Cahier Familial — 4 Générations</h1>
    <p style="font-size:8.6pt; margin-bottom:3mm;">
      Imprimez cette page pour recueillir la mémoire orale de vos aînés et consigner vos découvertes d’archives pour la lignée
      <strong>${escapeHtml(analysis.surname)}</strong> (${escapeHtml(wilaya.name)}).
    </p>

    <div class="tree-wrapper">
      <div class="tree-header-row">
        <div class="tree-header-cell">Génération 1 · Vous</div>
        <div class="tree-header-cell">Génération 2 · Parents</div>
        <div class="tree-header-cell">Génération 3 · Grands-Parents</div>
        <div class="tree-header-cell">Génération 4 · Arrière-G.-P.</div>
      </div>
      <div class="tree-cols">
        <div class="tree-col">
          <div class="tree-box root-box">
            <div class="tb-lbl">Sujet / Branche étudiée</div>
            <div class="tb-line">${escapeHtml(analysis.surname)}</div>
            <div class="tb-lbl">Prénom(s)</div>
            <div class="tb-line-sm"></div>
            <div class="tb-lbl">Wilaya / Commune</div>
            <div class="tb-line" style="font-weight:400; font-size:7pt;">${escapeHtml(wilaya.code)} · ${escapeHtml(wilaya.name)}</div>
          </div>
        </div>

        <div class="tree-col">
          <div class="tree-box">
            <div class="tb-lbl">Père (Nom &amp; Prénoms)</div>
            <div class="tb-line-sm"></div>
            <div class="tb-lbl">Né vers / Commune</div>
            <div class="tb-line-sm"></div>
          </div>
          <div class="tree-box">
            <div class="tb-lbl">Mère (Nom de naissance)</div>
            <div class="tb-line-sm"></div>
            <div class="tb-lbl">Née vers / Commune</div>
            <div class="tb-line-sm"></div>
          </div>
        </div>

        <div class="tree-col">
          <div class="tree-box">
            <div class="tb-lbl">Grand-Père paternel</div>
            <div class="tb-line-sm"></div>
            <div class="tb-line-sm"></div>
          </div>
          <div class="tree-box">
            <div class="tb-lbl">Grand-Mère paternelle</div>
            <div class="tb-line-sm"></div>
            <div class="tb-line-sm"></div>
          </div>
          <div class="tree-box">
            <div class="tb-lbl">Grand-Père maternel</div>
            <div class="tb-line-sm"></div>
            <div class="tb-line-sm"></div>
          </div>
          <div class="tree-box">
            <div class="tb-lbl">Grand-Mère maternelle</div>
            <div class="tb-line-sm"></div>
            <div class="tb-line-sm"></div>
          </div>
        </div>

        <div class="tree-col">
          <div class="tree-box" style="min-height:9.5mm; padding:1.4mm 2mm;"><div class="tb-lbl">AGP Pat. (Père)</div><div class="tb-line-sm"></div></div>
          <div class="tree-box" style="min-height:9.5mm; padding:1.4mm 2mm;"><div class="tb-lbl">AGM Pat. (Mère)</div><div class="tb-line-sm"></div></div>
          <div class="tree-box" style="min-height:9.5mm; padding:1.4mm 2mm;"><div class="tb-lbl">AGP Pat. (Mère)</div><div class="tb-line-sm"></div></div>
          <div class="tree-box" style="min-height:9.5mm; padding:1.4mm 2mm;"><div class="tb-lbl">AGM Pat. (Mère)</div><div class="tb-line-sm"></div></div>
          <div class="tree-box" style="min-height:9.5mm; padding:1.4mm 2mm;"><div class="tb-lbl">AGP Mat. (Père)</div><div class="tb-line-sm"></div></div>
          <div class="tree-box" style="min-height:9.5mm; padding:1.4mm 2mm;"><div class="tb-lbl">AGM Mat. (Père)</div><div class="tb-line-sm"></div></div>
          <div class="tree-box" style="min-height:9.5mm; padding:1.4mm 2mm;"><div class="tb-lbl">AGP Mat. (Mère)</div><div class="tb-line-sm"></div></div>
          <div class="tree-box" style="min-height:9.5mm; padding:1.4mm 2mm;"><div class="tb-lbl">AGM Mat. (Mère)</div><div class="tb-line-sm"></div></div>
        </div>
      </div>
    </div>

    <h2 class="sub-title" style="margin-top:2mm;">Journal de relevé des actes &amp; variantes 1882</h2>
    <table class="worksheet-table">
      <thead>
        <tr>
          <th style="width:18%;">Orthographe 1882</th>
          <th style="width:20%;">Prénom(s) &amp; Parents</th>
          <th style="width:22%;">Douar / Fraction / Commune</th>
          <th style="width:12%;">Année</th>
          <th style="width:28%;">Source &amp; Cote (ANOM / APC / N° Acte)</th>
        </tr>
      </thead>
      <tbody>
        <tr><td></td><td></td><td></td><td></td><td></td></tr>
        <tr><td></td><td></td><td></td><td></td><td></td></tr>
        <tr><td></td><td></td><td></td><td></td><td></td></tr>
        <tr><td></td><td></td><td></td><td></td><td></td></tr>
        <tr><td></td><td></td><td></td><td></td><td></td></tr>
        <tr><td></td><td></td><td></td><td></td><td></td></tr>
        <tr><td></td><td></td><td></td><td></td><td></td></tr>
      </tbody>
    </table>
  </div>
  ${p9.footer}
</section>

<!-- ==================== PAGE 10 : RÉPERTOIRE OFFICIEL & COLOPHON ==================== -->
<section class="page page-inner">
  ${p10.header}
  <div class="page-body">
    <div class="section-kicker">Chapitre 09 · Sources vérifiées</div>
    <h1 class="page-title">Répertoire Officiel des Archives &amp; Colophon</h1>
    <p class="lead">
      Toutes les institutions ci-dessous sont des organismes publics officiels gratuits ou à accès réglementé.
      Méfiez-vous des sites commerciaux promettant des actes d’état civil instantanés contre paiement.
    </p>

    <div class="dir-item">
      <div class="dir-name">1. Archives Nationales d’Outre-Mer (ANOM — Aix-en-Provence)</div>
      <div class="dir-url">https://anom.archivesnationales.culture.gouv.fr</div>
      <p class="dir-desc">Base IREL, état civil numérisé d’Algérie (1830–1907), inventaires des Registres Matrices (Loi du 23 mars 1882) et fonds des Préfectures d’Alger, d’Oran, de Constantine et des Territoires du Sud.</p>
    </div>

    <div class="dir-item">
      <div class="dir-name">2. Ministère de l’Intérieur d’Algérie — Portail État Civil &amp; APC</div>
      <div class="dir-url">https://etatcivil.interieur.gov.dz</div>
      <p class="dir-desc">Informations officielles sur le Registre National Automatisé de l’État Civil (RNAEC), les extraits d’actes de naissance 12S et les démarches auprès des Assemblées Populaires Communales (APC).</p>
    </div>

    <div class="dir-item">
      <div class="dir-name">3. Archives Nationales d’Algérie (Birkhadem, Alger)</div>
      <div class="dir-url">https://www.archives-dgan.gov.dz</div>
      <p class="dir-desc">Fonds historiques nationaux, archives ottomanes (microfilms et registres du Beylik), archives administratives locales et bibliothèque historique.</p>
    </div>

    <div class="dir-item">
      <div class="dir-name">4. Service Central d’État Civil de Nantes (SCEC — Service-Public.fr)</div>
      <div class="dir-url">https://www.service-public.fr/particuliers/vosdroits/R1405</div>
      <p class="dir-desc">Demande gratuite en ligne de copie intégrale ou d’extrait pour les ressortissants français nés en Algérie avant l’indépendance (1962).</p>
    </div>

    <div class="dir-item">
      <div class="dir-name">5. Gallica — Bibliothèque nationale de France (BnF)</div>
      <div class="dir-url">https://gallica.bnf.fr</div>
      <p class="dir-desc">Accès libre à la presse d’Algérie (XIXe–XXe s.), aux annuaires coloniaux, aux cartes d’état-major (repérage précis des anciens douars) et aux études onomastiques d’époque.</p>
    </div>

    <div class="dir-item">
      <div class="dir-name">6. Service Historique de la Défense (SHD — CAPM Pau / Vincennes)</div>
      <div class="dir-url">https://www.servicehistorique.sga.defense.gouv.fr</div>
      <p class="dir-desc">Conservation des registres matricules militaires et dossiers de combattants (1914–1918, 1939–1945) contenant filiation, village et signalement.</p>
    </div>

    <div class="colophon-box">
      <h3>Colophon, Mention Légale &amp; Engagement RGPD — Origines d’Algérie</h3>
      <p>
        <strong>Édition personnalisée :</strong> Dossier réf. <strong>${escapeHtml(analysis.archiveCode)}</strong> établi le ${escapeHtml(analysis.generatedDateFr)}
        pour le patronyme <strong>${escapeHtml(analysis.surname)}</strong> (${escapeHtml(wilaya.code)} · ${escapeHtml(wilaya.name)}).
      </p>
      <p>
        <strong>Nature du document :</strong> Ouvrage numérique d’histoire, d’onomastique et de méthodologie archivistique produit par
        <strong>Origines d’Algérie (@OriginesdAlgérie)</strong>. Ce document a une vocation strictement culturelle, patrimoniale et éducative.
        Il ne remplace en aucun cas un acte d’état civil officiel, un certificat de nationalité ou une expertise généalogique notariale.
      </p>
      <p>
        <strong>Protection des données (RGPD / CNIL) :</strong> Aucun numéro d’identité, numéro de passeport, date de naissance précise ou donnée biométrique
        n’est collecté pour générer ce dossier. Les informations saisies servent exclusivement à la personnalisation de votre PDF et à son envoi.
      </p>
    </div>
  </div>
  ${p10.footer}
</section>

</body>
</html>`;
}



function buildPrintableDossierHtml(analysis) {
  const rawHtml = buildDossierHtml(analysis);
  const safeFile = ('Dossier_Origines_Algerie_' + analysis.surnameUpper + '.html')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^A-Za-z0-9_-]+/g, '_');
  const screenCss = `
<style id="algerie-viewer-css">
  @media print {
    * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    .dossier-toolbar { display: none !important; }
    body { background: #FFFFFF !important; padding-top: 0 !important; }
    .page { margin: 0 !important; box-shadow: none !important; }
  }
  @media screen {
    body {
      background: #1B2028 !important;
      padding: 78px 14px 48px 14px !important;
      min-height: 100vh;
    }
    .page {
      margin: 0 auto 22px auto !important;
      box-shadow: 0 18px 46px rgba(0, 0, 0, 0.45);
    }
    .dossier-toolbar {
      position: fixed;
      top: 0; left: 0; right: 0;
      z-index: 9999;
      background: #0D1014;
      border-bottom: 2px solid #D4A24C;
      color: #F7F2E7;
      padding: 12px 18px;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      font-family: "Segoe UI", Arial, sans-serif;
      box-shadow: 0 6px 24px rgba(0, 0, 0, 0.4);
    }
    .dt-info { display: flex; flex-direction: column; gap: 2px; }
    .dt-title { font-size: 13.5px; font-weight: 700; color: #E2B866; letter-spacing: 0.4px; }
    .dt-tip { font-size: 11.5px; color: #C5CEDB; }
    .dt-actions { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
    .dt-btn {
      border: none; cursor: pointer; font-weight: 700; font-size: 13px;
      padding: 9px 15px; border-radius: 7px; font-family: inherit;
    }
    .dt-btn-gold { background: linear-gradient(135deg, #E2B866, #C18F36); color: #111418; }
    .dt-btn-gold:hover { filter: brightness(1.06); }
    .dt-btn-ghost { background: rgba(255,255,255,0.09); color: #F7F2E7; border: 1px solid rgba(212,162,76,0.45); }
    .dt-btn-ghost:hover { background: rgba(255,255,255,0.16); }
  }
</style>`;
  const toolbarHtml = `
<div class="dossier-toolbar" role="region" aria-label="Barre de téléchargement PDF">
  <div class="dt-info">
    <div class="dt-title">✓ VOTRE DOSSIER PERSONNALISÉ DE 10 PAGES EST PRÊT (${escapeHtml(analysis.surnameUpper)})</div>
    <div class="dt-tip">Cliquez sur le bouton doré → choisissez <strong>« Enregistrer au format PDF »</strong> et cochez <strong>« Graphiques d’arrière-plan »</strong>.</div>
  </div>
  <div class="dt-actions">
    <button type="button" class="dt-btn dt-btn-gold" onclick="window.print()">🖨️ Enregistrer en PDF / Imprimer (A4)</button>
    <button type="button" class="dt-btn dt-btn-ghost" onclick="window.__downloadHtmlCopy()">⬇ Copie hors-ligne (.HTML)</button>
    <button type="button" class="dt-btn dt-btn-ghost" onclick="window.close()">✕ Fermer</button>
  </div>
</div>
<script>
window.__downloadHtmlCopy = function () {
  var clone = document.documentElement.cloneNode(true);
  var tb = clone.querySelector('.dossier-toolbar');
  if (tb) tb.remove();
  var html = '<!DOCTYPE html>' + clone.outerHTML;
  var blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  var u = URL.createObjectURL(blob);
  var a = document.createElement('a');
  a.href = u;
  a.download = ${JSON.stringify(safeFile)};
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(function () { URL.revokeObjectURL(u); }, 5000);
};
</script>`;
  return rawHtml
    .replace('</head>', screenCss + '\n</head>')
    .replace('<body>', '<body>\n' + toolbarHtml);
}

global.AlgerieDossier = { buildDossierHtml, buildPrintableDossierHtml };
})(typeof window !== 'undefined' ? window : globalThis);
