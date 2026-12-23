import { useId } from "react";

const Pine = ({ x, y, s = 1, fill }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} fill={fill} d="M0-62 13-38H7L19-18H11L25 6H4V16H-4V6H-25L-11-18H-19L-7-38H-13Z" />
);

const Lake = () => (
  <>
    <circle cx="196" cy="92" r="24" fill="#fff3cf" />
    <path fill="#a9a4cf" d="M0 176 46 118 74 146 122 84 168 142 196 116 270 180V240H0Z" />
    <path fill="#f4eef7" d="M122 84 144 112 130 108 120 118 110 106 103 109ZM46 118 58 130 47 128 38 128Z" />
    <path fill="#5f6fa6" d="M0 196 60 156 112 190 176 148 270 200V250H0Z" />
    <path fill="#6f9fc4" d="M0 214H270V360H0Z" />
    <path fill="#ffe2b8" opacity=".55" d="M172 222H220L212 227H180ZM164 236H230L218 242H176ZM178 252H216L208 257H186Z" />
    <path fill="#24485a" d="M0 250C50 236 96 246 134 262S214 288 270 274V360H0Z" />
    <Pine x="26" y="252" s="1.25" fill="#17343f" />
    <Pine x="58" y="262" s=".95" fill="#1d3f4b" />
    <Pine x="250" y="282" s="1.2" fill="#17343f" />
    <path fill="#8a4b36" d="M96 236H164V278H96Z" />
    <path fill="#6d3829" d="M134 236H164V278H134Z" />
    <path fill="#2c1f2b" d="M86 240 130 204 174 240Z" />
    <path fill="#ffd27a" d="M104 246H124V262H104ZM142 248H156V278H142Z" />
  </>
);

const Desert = () => (
  <>
    <circle cx="82" cy="104" r="34" fill="#fff0c4" />
    <path fill="#e89a6c" d="M0 196C60 150 116 172 160 186S236 168 270 150V360H0Z" />
    <path fill="#cf7350" d="M0 236C70 192 130 232 176 226S244 196 270 200V360H0Z" />
    <path fill="#a9503f" d="M176 226C214 220 244 196 270 200V300C230 288 196 262 176 226Z" />
    <path fill="#b85d45" d="M0 282C80 244 170 276 270 256V360H0Z" />
    <path fill="#fff6e6" d="M92 270A48 48 0 0 1 188 270Z" />
    <path fill="#e6cfb4" d="M140 222A48 48 0 0 1 188 270H152C156 252 152 234 140 222Z" />
    <path fill="#7b3a35" d="M126 270V252A14 14 0 0 1 154 252V270Z" />
    <path fill="#ffcf73" d="M132 270V253A8 8 0 0 1 148 253V270Z" />
    <path fill="none" stroke="#5c6b4a" strokeWidth="9" strokeLinecap="round" d="M226 284V226M226 262H211V244M226 254H241V236" />
  </>
);

const Coast = () => (
  <>
    <circle cx="64" cy="84" r="22" fill="#fff" />
    <path fill="#3f9fb5" d="M0 170H270V360H0Z" />
    <path fill="#2f86a3" d="M0 214C50 206 90 222 140 214S230 206 270 214V360H0Z" />
    <path fill="#fff" opacity=".6" d="M20 192H64L56 196H28ZM88 184H118L112 187H94ZM26 236H92L80 241H38Z" />
    <path fill="#e9d6b4" d="M270 150C226 150 176 158 150 176L138 214 148 250 126 300 132 360H270Z" />
    <path fill="#c7a981" d="M150 176 138 214 148 250 126 300 132 360H176L186 296 170 250 182 206Z" />
    <path fill="#6f9a5a" d="M270 142C226 142 176 150 146 176 182 182 226 170 270 174Z" />
    <path fill="#fff" d="M176 116H250V156H176Z" />
    <path fill="#d5e2e8" d="M220 116H250V156H220Z" />
    <path fill="#fff" d="M196 92H238V116H196Z" />
    <path fill="#2b6c86" d="M184 126H210V146H184ZM204 99H228V110H204Z" />
    <path fill="#d9654b" d="M170 112H256V118H170ZM190 88H244V93H190Z" />
  </>
);

const SCENES = {
  lake: { sky: ["#6f7fc0", "#ffc9a3"], Drawing: Lake },
  desert: { sky: ["#f08a5d", "#ffd9a0"], Drawing: Desert },
  coast: { sky: ["#7fd0e8", "#e4f7f7"], Drawing: Coast },
};

const Scene = ({ name, className }) => {
  const id = useId();
  const { sky, Drawing } = SCENES[name];

  return (
    <svg className={className} viewBox="0 0 270 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        <stop stopColor={sky[0]} />
        <stop offset=".6" stopColor={sky[1]} />
      </linearGradient>
      <rect width="270" height="360" fill={`url(#${id})`} />
      <Drawing />
    </svg>
  );
};

export default Scene;
