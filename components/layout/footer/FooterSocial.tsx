import { SOCIAL_LINKS } from '@/lib/site'

const STROKE = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' } as const

// Inline paths: lucide-react dropped its brand icons. Typed by platform, so a new link without an icon fails the build.
const GLYPHS: Record<(typeof SOCIAL_LINKS)[number]['platform'], React.ReactNode> = {
  Instagram: (
    <g {...STROKE}>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="0.6" fill="currentColor" stroke="none" />
    </g>
  ),
  Facebook: <path {...STROKE} d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />,
  YouTube: (
    <g {...STROKE}>
      <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
      <path d="m10 15 5-3-5-3z" />
    </g>
  ),
  Pinterest: (
    <path fill="currentColor" d="M12.017 0C5.396 0 .029 5.367.029 11.987c0 5.079 3.158 9.417 7.618 11.162-.105-.949-.199-2.403.041-3.439.219-.937 1.406-5.957 1.406-5.957s-.359-.72-.359-1.781c0-1.663.967-2.911 2.168-2.911 1.024 0 1.518.769 1.518 1.688 0 1.029-.653 2.567-.992 3.992-.285 1.193.6 2.165 1.775 2.165 2.128 0 3.768-2.245 3.768-5.487 0-2.861-2.063-4.869-5.008-4.869-3.41 0-5.409 2.562-5.409 5.199 0 1.033.394 2.143.889 2.741.099.12.112.225.085.345-.09.375-.293 1.199-.334 1.363-.053.225-.172.271-.401.165-1.495-.69-2.433-2.878-2.433-4.646 0-3.776 2.748-7.252 7.92-7.252 4.158 0 7.392 2.967 7.392 6.923 0 4.135-2.607 7.462-6.233 7.462-1.214 0-2.354-.629-2.758-1.379l-.749 2.848c-.269 1.045-1.004 2.352-1.498 3.146 1.123.345 2.306.535 3.55.535 6.607 0 11.985-5.365 11.985-11.987C23.97 5.39 18.592.026 11.985.026L12.017 0z" />
  ),
}

export default function FooterSocial() {
  return (
    <ul className="flex gap-2.5 list-none" aria-label="Social profiles">
      {SOCIAL_LINKS.map(({ platform, href }) => (
        <li key={platform}>
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer me"
            aria-label={`LitMeUp on ${platform}`}
            className="w-9 h-9 rounded-full border border-[#D8D0C4] flex items-center justify-center text-[#5C5449] no-underline cursor-pointer transition-all duration-200 hover:border-[#A8552C] hover:bg-[#A8552C] hover:text-[#EDE8E0] hover:-translate-y-0.5 focus-visible:border-[#A8552C] focus-visible:bg-[#A8552C] focus-visible:text-[#EDE8E0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2C2825]"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">{GLYPHS[platform]}</svg>
          </a>
        </li>
      ))}
    </ul>
  )
}
