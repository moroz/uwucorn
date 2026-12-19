import type { UnicornIconOptions } from "./types.js";

export const SVG_NS = "http://www.w3.org/2000/svg";

export const GALLOPING_UNICORN_SVG: string = `<svg
	class="unicorn"
	xmlns="http://www.w3.org/2000/svg"
	viewBox="0 0 84 70"
	width="100%"
	height="100%"
	overflow="visible"
	fill="#fffdf8"
	stroke="#291d33"
	stroke-width="2.4"
	stroke-linecap="round"
	stroke-linejoin="round"
>
	<g transform="translate(44, 44)">
		<g class="body">
			<g transform="translate(-44, -44)">
				<!-- Tail -->
				<g transform="translate(29, 36)">
					<g class="tail">
						<g transform="translate(-29, -36)">
							<path
								fill="#f986c1"
								d="M31 35C15 15 11 42 2 32Q4 44 14 43L9 48Q26 52 31 35Z"
							/>
							<path fill="#9d87ff" d="M28 34Q22 32 14 43L9 48Q26 52 28 34Z" />
							<path fill="#76dcff" d="M25 35Q20 43 15 44Q18 49 31 40Z" />
						</g>
					</g>
				</g>

				<!-- Far hind leg (Beat 1) -->
				<g class="leg-far-hind" transform="translate(34, 46.5)" fill="#ded6f7">
					<g class="hind-upper">
						<path stroke="none" d="M-3.8-5L4-5L2.2 8.5A3 3 0 0 1-3.8 8.5Z" />
						<path fill="none" d="M-3.8-4L-3.8 8.5A3 3 0 0 0 2.2 8.5L4-4" />
						<g transform="translate(-0.8, 8.5)">
							<g class="hind-shin">
								<path stroke="none" d="M-3-0.5L3-0.5L2.8 5A2.8 2.8 0 0 1-2.8 5Z" />
								<path fill="none" d="M-3 0L-2.8 5A2.8 2.8 0 0 0 2.8 5L3 0" />
								<g transform="translate(0, 5)">
									<g class="hind-hoof">
										<path d="M-2.8 0Q0 0.7 2.8 0L3.2 3.1Q3.4 4.5 0.3 4.5Q-3 4.5-2.9 3.1Z" />
									</g>
								</g>
							</g>
						</g>
					</g>
				</g>

				<!-- Far front leg (Beat 3) -->
				<g class="leg-far-front" transform="translate(52.5, 44.5)" fill="#ded6f7">
					<g class="front-upper">
						<path stroke="none" d="M-3.3 0A3.3 3.3 0 0 1 3.3 0L4.4 9A2.9 2.9 0 0 1-1.4 9Z" />
						<path fill="none" d="M-3.3 0L-1.4 9A2.9 2.9 0 0 0 4.4 9L3.3 0" />
						<g transform="translate(1.5, 9)">
							<g class="front-shin">
								<path stroke="none" d="M-2.9-0.5L2.9-0.5L3 6.2A2.7 2.7 0 0 1-2.4 6.2Z" />
								<path fill="none" d="M-2.9 0L-2.4 6.2A2.7 2.7 0 0 0 3 6.2L2.9 0" />
								<g transform="translate(0.3, 6.2)">
									<g class="front-hoof">
										<path d="M-2.7 0Q0 0.7 2.7 0L3.1 3.3Q3.3 4.7 0.3 4.7Q-2.9 4.7-2.8 3.3Z" />
									</g>
								</g>
							</g>
						</g>
					</g>
				</g>

				<!-- Mane and horn -->
				<path
					fill="#ff86b4"
					d="M60 17Q47 5 41 16Q37 22 31 20Q31 26 35 27Q28 31 26 27Q29 43 51 35Z"
				/>
				<path fill="#a38aff" d="M49 18Q44 30 35 27Q29 31 26 27Q29 43 51 35Z" />
				<path fill="#74ddfa" d="M46 26Q42 35 33 33L42 42L55 30Z" />
				<path fill="#ffcd41" d="M56 19L77 2L66 25Z" />
				<path d="M65 12L70 14" />

				<!-- Torso and head -->
				<path
					d="M42 33Q26 27 23 43Q22 50 32 52Q41 55 51 49Q58 46 61 34Q70 41 77 35Q85 27 68 20Q64 12 54 15L46 8Q43 14 46 21Z"
				/>
				<path fill="#ffacd0" d="M76 25Q68 29 71 37Q83 36 79 28Z" />
				<circle cx="76" cy="30" r=".6" />
				<circle cx="61" cy="24" r="3.1" fill="#291d33" stroke="none" />
				<circle cx="62" cy="23" r=".9" fill="white" stroke="none" />
				<ellipse cx="57" cy="29" rx="3.6" ry="1.8" fill="#ffa8ba" stroke="none" />

				<!-- Near hind leg (Beat 2) -->
				<g class="leg-near-hind" transform="translate(28, 46.5)" fill="#fffdf8">
					<g class="hind-upper">
						<path
							stroke="none"
							d="M-4.5 0Q-4.5-4.4 0-4.4Q4.7-4.4 4.7 1.5L2.2 9A3.2 3.2 0 0 1-4.2 9Z"
						/>
						<path fill="none" d="M-4.5 0.5L-4.2 9A3.2 3.2 0 0 0 2.2 9L4.4 4.8" />
						<g transform="translate(-1, 9)">
							<g class="hind-shin">
								<path stroke="none" d="M-3.2-0.5L3.2-0.5L3 5.5A3 3 0 0 1-3 5.5Z" />
								<path fill="none" d="M-3.2 0L-3 5.5A3 3 0 0 0 3 5.5L3.2 0" />
								<g transform="translate(0, 5.5)">
									<g class="hind-hoof">
										<path d="M-3 0Q0 0.8 3 0L3.4 3.3Q3.6 4.8 0.3 4.8Q-3.2 4.8-3.1 3.3Z" />
									</g>
								</g>
							</g>
						</g>
					</g>
				</g>

				<!-- Near front leg (Beat 4) -->
				<g class="leg-near-front" transform="translate(49.5, 45.5)" fill="#fffdf8">
					<g class="front-upper">
						<path
							stroke="none"
							d="M-4.2 1.5Q-4.2-4 0.2-4Q4.6-4 4.6 0.5L3.6 9.5A3.1 3.1 0 0 1-2.6 9.5Z"
						/>
						<path fill="none" d="M-3.8 4.4L-2.6 9.5A3.1 3.1 0 0 0 3.6 9.5L4.5 1" />
						<g transform="translate(0.5, 9.5)">
							<g class="front-shin">
								<path stroke="none" d="M-3.1-0.5L3.1-0.5L3.1 5.9A2.9 2.9 0 0 1-2.7 5.9Z" />
								<path fill="none" d="M-3.1 0L-2.7 5.9A2.9 2.9 0 0 0 3.1 5.9L3.1 0" />
								<g transform="translate(0.2, 5.9)">
									<g class="front-hoof">
										<path d="M-2.9 0Q0 0.8 2.9 0L3.3 3.4Q3.5 4.9 0.3 4.9Q-3.1 4.9-3 3.4Z" />
									</g>
								</g>
							</g>
						</g>
					</g>
				</g>

				<!-- Cutie mark star -->
				<path
					fill="#ffca3c"
					stroke="none"
					d="M32 36L34 40L38 42L34 44L32 48L30 44L26 42L30 40Z"
				/>
			</g>
		</g>
	</g>
</svg>`;

export const TRAIL_OVERLAY_STYLES: string = `
:host {
	position: fixed;
	inset: 0;
	pointer-events: none;
	overflow: hidden;
	display: block;
}

.trail {
	position: absolute;
	inset: 0;
	pointer-events: none;
	overflow: hidden;
}

.companion {
	position: absolute;
	top: 0;
	left: 0;
	width: var(--uwucorn-width, 58px);
	height: var(--uwucorn-height, 48px);
	z-index: 1;
	opacity: 0;
	filter: drop-shadow(0 1px 1px #0003);
	transform-origin: 50% 50%;
	will-change: transform, opacity;
}

.unicorn {
	--gallop-duration: 0.54s;
	display: block;
	width: 100%;
	height: 100%;
	overflow: visible;
}

.body,
.tail,
.hind-upper,
.hind-shin,
.hind-hoof,
.front-upper,
.front-shin,
.front-hoof {
	transform-origin: 0 0;
	transition: transform 0.22s ease-out;
}

/* Four-beat transverse gallop phase offsets:
   Beat 1: Far hind (0%), Beat 2: Near hind (14%),
   Beat 3: Far front (40%), Beat 4: Near front (54%),
   followed by gathered suspension (79%–100%). */
.leg-far-hind {
	--delay: 0s;
}

.leg-near-hind {
	--delay: calc(var(--gallop-duration) * -0.86);
}

.leg-far-front {
	--delay: calc(var(--gallop-duration) * -0.6);
}

.leg-near-front {
	--delay: calc(var(--gallop-duration) * -0.46);
}

.running .body {
	animation: uwucorn-body-bounce var(--gallop-duration) linear infinite;
}

.running .tail {
	animation: uwucorn-tail-swish var(--gallop-duration) ease-in-out infinite;
}

.running .hind-upper {
	animation: uwucorn-hind-hip var(--gallop-duration) linear var(--delay) infinite;
}

.running .hind-shin {
	animation: uwucorn-hind-shin var(--gallop-duration) linear var(--delay) infinite;
}

.running .hind-hoof {
	animation: uwucorn-hind-hoof var(--gallop-duration) linear var(--delay) infinite;
}

.running .front-upper {
	animation: uwucorn-front-shoulder var(--gallop-duration) linear var(--delay) infinite;
}

.running .front-shin {
	animation: uwucorn-front-knee var(--gallop-duration) linear var(--delay) infinite;
}

.running .front-hoof {
	animation: uwucorn-front-hoof var(--gallop-duration) linear var(--delay) infinite;
}

@keyframes uwucorn-body-bounce {
	0% {
		transform: translateY(0.8px) rotate(-3.5deg);
		animation-timing-function: ease-out;
	}
	16% {
		transform: translateY(-1.8px) rotate(-5deg);
		animation-timing-function: ease-in-out;
	}
	34% {
		transform: translateY(-0.5px) rotate(3.5deg);
		animation-timing-function: ease-in;
	}
	48% {
		transform: translateY(2px) rotate(4deg);
		animation-timing-function: ease-out;
	}
	62% {
		transform: translateY(0.5px) rotate(-1.5deg);
		animation-timing-function: ease-out;
	}
	82% {
		transform: translateY(-5px) rotate(-5.5deg);
		animation-timing-function: ease-in;
	}
	100% {
		transform: translateY(0.8px) rotate(-3.5deg);
	}
}

@keyframes uwucorn-tail-swish {
	0% {
		transform: rotate(4deg);
	}
	25% {
		transform: rotate(-7deg);
	}
	50% {
		transform: rotate(8deg);
	}
	75% {
		transform: rotate(-5deg);
	}
	100% {
		transform: rotate(4deg);
	}
}

@keyframes uwucorn-hind-hip {
	0% {
		transform: rotate(-32deg);
	}
	12% {
		transform: rotate(2deg);
	}
	26% {
		transform: rotate(44deg);
		animation-timing-function: ease-in-out;
	}
	44% {
		transform: rotate(24deg);
		animation-timing-function: ease-in-out;
	}
	68% {
		transform: rotate(-28deg);
		animation-timing-function: ease-out;
	}
	88% {
		transform: rotate(-38deg);
		animation-timing-function: ease-in;
	}
	100% {
		transform: rotate(-32deg);
	}
}

@keyframes uwucorn-hind-shin {
	0% {
		transform: rotate(-4deg);
	}
	12% {
		transform: rotate(4deg);
	}
	26% {
		transform: rotate(4deg);
		animation-timing-function: ease-out;
	}
	46% {
		transform: rotate(44deg);
		animation-timing-function: ease-in-out;
	}
	68% {
		transform: rotate(34deg);
		animation-timing-function: ease-in-out;
	}
	88% {
		transform: rotate(2deg);
	}
	100% {
		transform: rotate(-4deg);
	}
}

@keyframes uwucorn-hind-hoof {
	0% {
		transform: rotate(16deg);
	}
	12% {
		transform: rotate(-6deg);
	}
	26% {
		transform: rotate(22deg);
		animation-timing-function: ease-out;
	}
	48% {
		transform: rotate(34deg);
		animation-timing-function: ease-in-out;
	}
	72% {
		transform: rotate(26deg);
		animation-timing-function: ease-in-out;
	}
	88% {
		transform: rotate(12deg);
	}
	100% {
		transform: rotate(16deg);
	}
}

@keyframes uwucorn-front-shoulder {
	0% {
		transform: rotate(-36deg);
	}
	12% {
		transform: rotate(2deg);
	}
	26% {
		transform: rotate(34deg);
		animation-timing-function: ease-in-out;
	}
	46% {
		transform: rotate(10deg);
		animation-timing-function: ease-in-out;
	}
	70% {
		transform: rotate(-32deg);
		animation-timing-function: ease-out;
	}
	88% {
		transform: rotate(-46deg);
		animation-timing-function: ease-in;
	}
	100% {
		transform: rotate(-36deg);
	}
}

@keyframes uwucorn-front-knee {
	0% {
		transform: rotate(4deg);
	}
	12% {
		transform: rotate(4deg);
	}
	26% {
		transform: rotate(18deg);
		animation-timing-function: ease-out;
	}
	48% {
		transform: rotate(74deg);
		animation-timing-function: ease-in-out;
	}
	70% {
		transform: rotate(42deg);
		animation-timing-function: ease-in-out;
	}
	88% {
		transform: rotate(6deg);
	}
	100% {
		transform: rotate(4deg);
	}
}

@keyframes uwucorn-front-hoof {
	0% {
		transform: rotate(14deg);
	}
	12% {
		transform: rotate(-6deg);
	}
	26% {
		transform: rotate(24deg);
		animation-timing-function: ease-out;
	}
	48% {
		transform: rotate(36deg);
		animation-timing-function: ease-in-out;
	}
	72% {
		transform: rotate(22deg);
		animation-timing-function: ease-in-out;
	}
	88% {
		transform: rotate(6deg);
	}
	100% {
		transform: rotate(14deg);
	}
}
`;

export function renderUnicornIconMarkup(
  options: UnicornIconOptions = {},
): string {
  const enabled = options.enabled ?? true;
  const size = options.size ?? 28;
  const transform = enabled
    ? "translate(0 7)"
    : "translate(9 14) scale(0.78)";
  const opacity = enabled ? "1" : "0.85";

  const backgroundDisc = enabled
    ? ""
    : `<circle cx="42" cy="42" r="37" fill="#fffdf8" />`;

  const prohibitionOverlay = enabled
    ? ""
    : `<circle cx="42" cy="42" r="36" fill="none" stroke="#dc2626" stroke-width="7.5" />` +
      `<line x1="16.5" y1="16.5" x2="67.5" y2="67.5" stroke="#dc2626" stroke-width="7.5" stroke-linecap="butt" />`;

  return `<svg xmlns="${SVG_NS}" width="${size}" height="${size}" viewBox="0 0 84 84" aria-hidden="true">${backgroundDisc}<g transform="${transform}" opacity="${opacity}" fill="#fffdf8" stroke="#291d33" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path fill="#f986c1" d="M31 35C15 15 11 42 2 32Q4 44 14 43L9 48Q26 52 31 35Z" /><path fill="#9d87ff" d="M28 34Q22 32 14 43L9 48Q26 52 28 34Z" /><path fill="#76dcff" d="M25 35Q20 43 15 44Q18 49 31 40Z" /><path fill="#ff86b4" d="M60 17Q47 5 41 16Q37 22 31 20Q31 26 35 27Q28 31 26 27Q29 43 51 35Z" /><path fill="#a38aff" d="M49 18Q44 30 35 27Q29 31 26 27Q29 43 51 35Z" /><path fill="#74ddfa" d="M46 26Q42 35 33 33L42 42L55 30Z" /><path fill="#ffcd41" d="M56 19L77 2L66 25Z" /><path fill="#ded6f7" d="M27 47L26 63Q29 69 34 64L40 50M46 45L61 51Q68 52 68 45L56 38Z" /><path d="M42 33Q26 27 23 43L12 54Q8 62 17 62L32 52Q40 57 51 49L65 62Q72 64 72 56L57 39L61 34Q70 41 77 35Q85 27 68 20Q64 12 54 15L46 8Q43 14 46 21Z" /><path fill="#ffacd0" d="M76 25Q68 29 71 37Q83 36 79 28Z" /><circle cx="61" cy="24" r="3.4" fill="#291d33" stroke="none" /><circle cx="62" cy="23" r="1.1" fill="white" stroke="none" /><ellipse cx="57" cy="29" rx="3.8" ry="2" fill="#ffa8ba" stroke="none" /></g>${prohibitionOverlay}</svg>`;
}

export function createUnicornIcon(
  options: UnicornIconOptions = {},
): SVGSVGElement {
  if (typeof document === "undefined") {
    throw new Error("createUnicornIcon() requires a browser DOM environment.");
  }
  const template = document.createElement("template");
  template.innerHTML = renderUnicornIconMarkup(options);
  return template.content.firstElementChild as SVGSVGElement;
}
