type Option = { label: string; value: string };

export const ADAPT_OPTIONS = {
  style: [
    { label: "Fotogerçekçi", value: "photorealistic, natural textures" },
    { label: "Sinematik", value: "cinematic film still, subtle grain" },
    { label: "Dijital illüstrasyon", value: "detailed digital illustration, clean shapes" },
    { label: "3B render", value: "3D render, physically based materials" },
    { label: "Suluboya", value: "watercolor painting, soft bleeding edges" },
    { label: "Yağlı boya", value: "oil painting, visible brush strokes" },
    { label: "Anime çizimi", value: "anime art, crisp linework and cel shading" },
  ],
  camera: [
    { label: "Yakın çekim", value: "close-up shot, shallow depth of field" },
    { label: "Bel üstü", value: "medium shot framed from the waist up" },
    { label: "Tam boy", value: "full-body shot, head to toe" },
    { label: "Geniş açı", value: "wide-angle shot showing the surroundings" },
    { label: "Alt açı", value: "low-angle view looking upward" },
    { label: "Kuş bakışı", value: "top-down overhead view" },
    { label: "Makro", value: "macro lens, extreme surface detail" },
  ],
  light: [
    { label: "Gün batımı", value: "warm golden hour sunlight, long shadows" },
    { label: "Yumuşak gün ışığı", value: "soft diffused daylight" },
    { label: "Stüdyo", value: "three-point studio lighting" },
    { label: "Ters ışık", value: "strong backlight with a glowing rim" },
    { label: "Neon ışıkları", value: "colored neon light with glossy reflections" },
    { label: "Dramatik gölge", value: "hard side light, deep contrasting shadows" },
    { label: "Mavi saat", value: "cool blue hour ambient light" },
  ],
  atmosphere: [
    { label: "Huzurlu", value: "calm, quiet mood" },
    { label: "Neşeli", value: "cheerful, lively mood" },
    { label: "Gizemli", value: "mysterious mood, drifting haze" },
    { label: "Epik", value: "epic, grand sense of scale" },
    { label: "Nostaljik", value: "nostalgic, wistful mood" },
    { label: "Gergin", value: "tense, ominous mood" },
    { label: "Rüya gibi", value: "dreamlike, ethereal mood" },
  ],
  palette: [
    { label: "Sıcak tonlar", value: "warm reds, oranges and ambers" },
    { label: "Soğuk tonlar", value: "cool blues, teals and violets" },
    { label: "Pastel tonlar", value: "soft pastel colors" },
    { label: "Toprak tonları", value: "earthy browns, ochres and olive greens" },
    { label: "Siyah beyaz", value: "black and white, rich tonal range" },
    { label: "Canlı renkler", value: "vivid, highly saturated colors" },
    { label: "Turkuaz ve turuncu", value: "teal and orange color grade" },
  ],
  aspectRatio: ["1:1", "4:5", "3:4", "2:3", "3:2", "16:9", "9:16"].map((r) => ({ label: r, value: r })),
} satisfies Record<string, Option[]>;

// Order here is the order of the change lines.
const LINES = [
  ["subject", "Subject"],
  ["setting", "Setting"],
  ["style", "Style"],
  ["camera", "Camera"],
  ["light", "Lighting"],
  ["atmosphere", "Atmosphere"],
  ["palette", "Color palette"],
  ["aspectRatio", "Aspect ratio"],
] as const;

export type AdaptInput = Partial<Record<"reference" | (typeof LINES)[number][0], string>>;

export function composeAdaptedPrompt(input: AdaptInput): string {
  const reference = input.reference?.trim() ?? "";
  const changes = LINES.flatMap(([key, label]) => {
    const value = input[key]?.trim();
    return value ? [`- ${label}: ${value}`] : [];
  }).join("\n");

  if (!changes) return reference;
  if (!reference) return `Create an image with these specifications:\n${changes}`;
  return `Adapt the reference prompt below into a new image prompt. Keep its structure, level of detail and quality cues. Apply these changes and rewrite any part that conflicts with them:
${changes}

Reference prompt:
"""
${reference}
"""`;
}
