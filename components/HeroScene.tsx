import { staticImageAt } from "./StaticImage";

/** Ilustração vetorial da hero. O agendamento é um exemplo, não um registro. */
export default function HeroScene() {
  return <div className="tw-hero-stage" role="img" aria-label="Exemplo ilustrativo: uma cliente pede um horário, a atendente agenda e o Tech informa a dona do negócio.">
    <svg viewBox="0 0 570 530" aria-hidden="true" focusable="false" style={{width:'100%',height:'auto',overflow:'visible',display:'block',fontFamily:'Inter,Arial,sans-serif'}}>
      <defs>
        <linearGradient id="hs-paper" x2=".8" y2="1"><stop stopColor="#f5f8ff"/><stop offset="1" stopColor="#dce8ff"/></linearGradient>
        <linearGradient id="hs-blue" x1="0" x2=".9" y2="1"><stop stopColor="#4880ff"/><stop offset=".55" stopColor="#1457f5"/><stop offset="1" stopColor="#10399c"/></linearGradient>
        <filter id="hs-shade" x="-40%" y="-50%" width="180%" height="215%"><feDropShadow dx="0" dy="9" stdDeviation="9" floodColor="#092b85" floodOpacity=".13"/></filter>
        <pattern id="hs-dots" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#8ca9de" opacity=".46"/></pattern>
        <clipPath id="hs-lu"><circle cx="0" cy="0" r="20"/></clipPath>
        <clipPath id="hs-tech"><circle cx="0" cy="0" r="20"/></clipPath>
      </defs>
      {/* Folha editorial com trilho contínuo entre mensagem, agenda e gestão. */}
      <rect x="24" y="26" width="524" height="484" rx="34" fill="url(#hs-paper)" stroke="#c8d8f3"/>
      <rect x="25" y="27" width="522" height="482" rx="34" fill="url(#hs-dots)"/>
      <g fill="#38558d" fontFamily="ui-monospace,monospace" fontWeight="600" fontSize="10" letterSpacing="1.9">
        <text x="50" y="58">TECHWAY  /  EM CENA</text><text x="525" y="58" textAnchor="end">FIG. 01</text>
      </g>
      <path d="M48 73H524" stroke="#c0d0e9"/>
      <g fill="none" strokeLinecap="round">
        <path d="M48 172C112 174 71 249 113 276S263 251 355 295s35 89 15 107 18 63 85 61" stroke="#fafdff" strokeWidth="11"/>
        <path d="M48 172C112 174 71 249 113 276S263 251 355 295s35 89 15 107 18 63 85 61" stroke="#5587e6" strokeWidth="2" strokeDasharray="3 7"/>
      </g>
      <g transform="translate(62 94) rotate(-4 138 40)" filter="url(#hs-shade)">
        <path d="M21 0H255Q275 0 275 20V58Q275 77 255 77H33L16 90V76Q0 72 0 56V21Q0 0 21 0Z" fill="white" stroke="#c4d5ef" strokeWidth="1.3"/>
        <text x="19" y="24" fill="#4770ab" fontSize="10" fontWeight="700" letterSpacing="1.5">CLIENTE</text>
        <text x="19" y="53" fill="#142c56" fontSize="23" fontWeight="650" letterSpacing="-.9">Tem horário às 9h30?</text>
      </g>
      <g transform="translate(102 231) rotate(-8 130 92)" filter="url(#hs-shade)">
        <rect x="2" y="9" width="325" height="159" rx="19" fill="#b7caf2" stroke="#a3bce4"/>
        <rect x="0" y="4" width="325" height="158" rx="19" fill="#eaf0fc" stroke="#b9ccef"/>
        <rect width="325" height="157" rx="19" fill="white" stroke="#c1cfe9"/>
        <path d="M19 0H306Q325 0 325 19V41H0V19Q0 0 19 0" fill="url(#hs-blue)"/>
        <path d="M22 15h13v13H22zm2-3v6m7-6v6m-9 3h12" fill="none" stroke="white" strokeWidth="1.5" strokeLinejoin="round"/>
        <text x="43" y="26" fill="white" fontSize="11" fontWeight="750" letterSpacing="1.1">AGENDA DO NEGÓCIO</text>
        <circle cx="295" cy="21" r="3" fill="#ccdfff"/><circle cx="305" cy="21" r="3" fill="#ccdfff"/>
        <text x="20" y="110" fill="#123575" fontSize="64" fontWeight="770" letterSpacing="-5">09:30</text>
        <path d="M21 126h126m5 0h139" stroke="#c8d9ef" strokeDasharray="2 3"/>
        <text x="22" y="145" fill="#506a94" fontSize="11" fontWeight="650" letterSpacing="1">HORÁRIO AGENDADO</text>
        <g transform="translate(255 86)"><circle r="27" fill="#eaf1ff"/><path d="m-10 1 7 7 14-15" stroke="#1457f5" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round"/></g>
      </g>
      <g transform="translate(264 161) rotate(5 122 34)" filter="url(#hs-shade)">
        <path d="M15 0H232Q247 0 247 16V54Q247 69 231 69H216l1 10-21-10H16Q0 69 0 53V16Q0 0 15 0Z" fill="#164ff0"/>
        <g transform="translate(32 33)"><circle r="22" fill="#b6d1ff"/><image x="-20" y="-20" width="40" height="40" href={staticImageAt("/illustrations/agentes/luluzinha.jpg", 128)} clipPath="url(#hs-lu)" preserveAspectRatio="xMidYMid slice"/></g>
        <text x="65" y="28" fill="#e4ecff" fontSize="10" fontWeight="700" letterSpacing="1.3">SEU ATENDENTE</text>
        <text x="65" y="51" fill="white" fontSize="19" fontWeight="650" letterSpacing="-.5">Pronto, agendei!</text>
      </g>
      <g transform="translate(224 403) rotate(2 130 36)" filter="url(#hs-shade)">
        <rect width="284" height="68" rx="17" fill="#17355f"/>
        <g transform="translate(34 34)"><circle r="22" fill="#81abff"/><image x="-20" y="-20" width="40" height="40" href={staticImageAt("/illustrations/agentes/tech.webp", 128)} clipPath="url(#hs-tech)" preserveAspectRatio="xMidYMid slice"/></g>
        <text x="69" y="26" fill="#b4cdff" fontSize="10" fontWeight="750" letterSpacing="1.4">TECH  /  PARA VOCÊ</text>
        <text x="69" y="49" fill="white" fontSize="17" fontWeight="600" letterSpacing="-.45">Novo horário na agenda.</text>
      </g>
      <g stroke="#356de5" fill="none" strokeWidth="2.3" strokeLinecap="round"><path d="M457 110v23m-11-11h22m-19-8 15 16m0-16-15 16"/><path d="M72 390v14m-7-7h14"/></g>
      <text x="51" y="487" fontFamily="ui-monospace,monospace" fontSize="9.5" letterSpacing="1.2" fill="#526f9d">CENA ILUSTRATIVA</text>
    </svg>
  </div>
}
