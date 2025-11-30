export const COLORS = {
  primary: '#2B0F3A',
  accent: '#00F0FF',
  banana: '#FFD84D',
  cardBg: '#1e0b29', // Slightly lighter than primary for cards
  text: '#FFFFFF',
};

export const POSE_PROMPTS: Record<string, string> = {
  CANDID: "Minta wanita dalam foto melakukan foto ulang dengan pose candid dan sudut foto yang berbeda.",
  KAWAI: "Minta wanita dalam foto melakukan foto ulang dengan pose kawai dan sudut foto yang berbeda.",
  PLAYFULL: "Minta wanita dalam foto melakukan foto ulang dengan pose playfull dan sudut foto yang berbeda.",
  RELAX: "Minta wanita dalam foto melakukan foto ulang dengan pose relax dan sudut foto yang berbeda.",
};

export const DEFAULT_VISION_INSTRUCTION = `Tugas kamu adalah melakukan image-to-text / image-to-prompt dari foto yang saya kirim.

Hanya hasilkan 8 elemen berikut ini:

Pose
Outfit
Background
Lighting
Camera angle
Framing
Color tones
Environment ambience

PENTING:
Jangan sertakan ekspresi wajah.
Jangan sertakan makeup.
Jangan mendeskripsikan wajah.
Jangan mendeskripsikan karakter, identitas, atau emosi.
Fokus hanya pada pose, pakaian, latar, ambience dan properti visual lain yang TERLIHAT.

Setelah kamu menghasilkan deskripsi 8 elemen di atas, susun output akhir dengan format berikut:

Image 1 is the base reference.
((Do NOT change the face, skin tone and body proportions of the woman in Image 1.))
Keep her identity 100% the same.

Pose: [Isi dengan deskripsi Pose]
Outfit: [Isi dengan deskripsi Outfit]
Background: [Isi dengan deskripsi Background]
Lighting: [Isi dengan deskripsi Lighting]
Camera angle: [Isi dengan deskripsi Camera angle]
Framing: [Isi dengan deskripsi Framing]
Color tones: [Isi dengan deskripsi Color tones]
Environment ambience: [Isi dengan deskripsi Environment ambience]

((Keep face, skin tone, body proportions)).
((Wajah, warna kulit, ukuran tubuh, bentuk dada tetap sama persis seperti Image 1)).`;