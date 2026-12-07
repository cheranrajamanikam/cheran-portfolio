import { PROFILE } from '../data/profile';

export function SignatureSVG() {
  return (
    <div
      className="relative flex justify-center select-none pointer-events-none mb-2"
      aria-label={`${PROFILE.identity.signatureText} signature`}
    >
      <svg
        viewBox="0 0 460 115"
        className="w-56 sm:w-72 md:w-80 h-auto overflow-visible"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="sigGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.12)" />
            <stop offset="35%" stopColor="rgba(255,255,255,0.42)" />
            <stop offset="70%" stopColor="rgba(147,197,253,0.45)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0.16)" />
          </linearGradient>
          <filter id="sigGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        {/* Handwritten cursive path spelling "Cheran" */}
        <path
          pathLength={1000}
          d="M 118 32 C 88 18, 56 38, 52 68 C 48 92, 74 102, 108 82 C 122 72, 134 52, 144 26 L 136 86 C 142 66, 158 56, 166 64 C 172 70, 164 86, 178 84 C 194 82, 208 66, 214 58 C 218 52, 210 48, 202 56 C 192 66, 198 86, 218 82 C 234 78, 242 62, 250 54 C 254 50, 258 58, 254 68 C 252 76, 256 84, 266 78 C 276 72, 286 58, 296 54 C 284 56, 276 70, 282 80 C 288 88, 304 76, 310 62 L 308 82 C 314 68, 326 56, 336 60 C 344 64, 338 82, 354 80 C 370 78, 392 68, 412 62"
          stroke="url(#sigGrad)"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          filter="url(#sigGlow)"
          className="signature-path"
        />
      </svg>
    </div>
  );
}
