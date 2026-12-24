// Scalable NR monogram reconstructed from the supplied NueRev brand reference.
// The diagonal negative space stays transparent, including on dark backgrounds.
const navy = 'M148 314 236 46H326L394 157 430 46H601L322 217 284 153 260 249Z';
const green = 'M177 314 255 269 243 314Z M328 231 497 127 438 314H368Z M519 115 622 50C657 63 674 94 673 128 671 169 639 209 590 222L655 314H541L479 225 496 174H550C575 174 590 161 592 143 593 126 580 115 559 115Z';
const shapes=(dark=false)=>`<path class="nr-primary" d="${navy}" fill="${dark?'#f8fffc':'#0d2336'}"/><path class="nr-accent" d="${green}" fill="${dark?'#83dfb7':'#017a5f'}"/>`;
export const monogram = `<svg class="mark nr-mark" viewBox="145 42 531 276" aria-hidden="true" focusable="false">${shapes()}</svg>`;
export const iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256"><rect x="5" y="5" width="246" height="246" rx="45" fill="#fff"/><svg x="20" y="69" width="216" height="118" viewBox="145 42 531 276">${shapes()}</svg></svg>`;
export const brandAssetSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256"><svg x="10" y="66" width="236" height="124" viewBox="145 42 531 276">${shapes()}</svg></svg>`;
export const socialShareSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
<defs><linearGradient id="bg"><stop stop-color="#081b2b"/><stop offset="1" stop-color="#103b40"/></linearGradient><pattern id="grid" width="46" height="46" patternUnits="userSpaceOnUse"><path d="M46 0H0V46" fill="none" stroke="#234351" stroke-opacity=".72"/></pattern></defs>
<rect width="1200" height="630" fill="url(#bg)"/><rect width="1200" height="630" fill="url(#grid)"/>
<svg x="68" y="60" width="65" height="37" viewBox="145 42 531 276">${shapes(true)}</svg>
<text x="145" y="99" font-family="DejaVu Sans" font-weight="700" font-size="36" fill="#f8fffc">Nue<tspan fill="#83dfb7">Rev</tspan></text>
<g font-family="DejaVu Sans" font-weight="700" fill="#fff"><text x="66" y="246" font-size="60">Find new revenue.</text><text x="66" y="325" font-size="60" fill="#a7f5c6">Keep more of</text><text x="66" y="395" font-size="60" fill="#a7f5c6">what you earn.</text></g>
<g font-family="DejaVu Sans" font-size="27" fill="#b9cbd2"><text x="68" y="514">Innovative solutions designed to</text><text x="68" y="555">strengthen your bottom line.</text></g>
<g fill="none" stroke="#4b987f" stroke-opacity=".48" stroke-width="1.6"><ellipse cx="945" cy="315" rx="250" ry="195"/><ellipse cx="945" cy="315" rx="210" ry="160"/><ellipse cx="945" cy="315" rx="172" ry="125"/></g>
<rect x="843" y="215" width="204" height="201" rx="49" fill="#174049" stroke="#83dfb7" stroke-width="1.7"/>
<svg x="869" y="270" width="152" height="90" viewBox="145 42 531 276">${shapes(true)}</svg>
<g fill="#83dfb7"><circle cx="776" cy="230" r="5.5"/><circle cx="1075" cy="199" r="5.5"/><circle cx="841" cy="444" r="5.5"/><circle cx="1129" cy="380" r="5.5"/></g>
</svg>`;
