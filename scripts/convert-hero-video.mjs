import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
import ffmpegPath from "ffmpeg-static";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const input =
  process.argv[2] ?? "c:\\Users\\vladi\\Работа\\GARPIUM\\Анимация\\0001-0150.mkv";
const outDir = path.resolve(root, "public");

const variants = [
  { name: "480", size: 480, crf: 24 },
  { name: "720", size: 720, crf: 23 },
  { name: "1080", size: 1080, crf: 22 },
];

const centerSquareCrop =
  "crop=min(iw\\,ih):min(iw\\,ih),setsar=1";

function runFfmpeg(args) {
  const result = spawnSync(ffmpegPath, args, { stdio: "inherit" });
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

if (!existsSync(input)) {
  console.error(`Input not found: ${input}`);
  process.exit(1);
}

mkdirSync(outDir, { recursive: true });

for (const variant of variants) {
  const scale = `scale=${variant.size}:${variant.size}:flags=lanczos`;
  const vf = `${centerSquareCrop},${scale}`;

  const mp4 = path.join(outDir, `hero-animation-${variant.name}.mp4`);
  runFfmpeg([
    "-y",
    "-i",
    input,
    "-vf",
    vf,
    "-c:v",
    "libx264",
    "-preset",
    "medium",
    "-crf",
    String(variant.crf),
    "-pix_fmt",
    "yuv420p",
    "-movflags",
    "+faststart",
    "-an",
    mp4,
  ]);

  const webm = path.join(outDir, `hero-animation-${variant.name}.webm`);
  runFfmpeg([
    "-y",
    "-i",
    input,
    "-vf",
    vf,
    "-c:v",
    "libvpx-vp9",
    "-b:v",
    "0",
    "-crf",
    String(variant.crf + 6),
    "-row-mt",
    "1",
    "-an",
    webm,
  ]);
}

const poster = path.join(outDir, "hero-animation-poster.webp");
runFfmpeg([
  "-y",
  "-i",
  input,
  "-vf",
  `${centerSquareCrop},scale=960:960:flags=lanczos`,
  "-frames:v",
  "1",
  "-c:v",
  "libwebp",
  "-quality",
  "82",
  poster,
]);

console.log("Hero video variants ready in public/");
