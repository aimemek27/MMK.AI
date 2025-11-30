
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

const LegalLayout = ({ title, content }: { title: string, content: string }) => {
  const navigate = useNavigate();

  return (
    <div className="animate-in fade-in duration-500">
      {/* Back Button */}
      <button 
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-2 bg-[#2B0F3A] text-white hover:text-[#00F0FF] rounded-[12px] p-[10px] mb-8 transition-colors group"
      >
        <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
        <span className="font-bold">Back</span>
      </button>

      {/* Content Container */}
      <div className="max-w-[800px] mx-auto text-center md:text-left">
        <h1 className="text-3xl font-bold text-[#FFD84D] mb-8">{title}</h1>
        <div className="bg-[#1e0b29] p-8 rounded-2xl border border-[#4a2c5e]">
          <pre className="whitespace-pre-wrap font-sans text-gray-300 leading-relaxed text-sm md:text-base">
            {content}
          </pre>
        </div>
      </div>
    </div>
  );
};

export const PrivacyPolicy = () => {
  const content = `Privacy Policy

Kami di MMK.Ai menghargai privasi Anda. Website ini tidak mengumpulkan data pribadi tanpa izin. 
Kami hanya mengumpulkan informasi yang diberikan secara sukarela seperti email atau pesan yang Anda kirim melalui kontak.

Beberapa fitur mungkin menggunakan layanan pihak ketiga seperti Google, sehingga mereka dapat mengumpulkan data non-pribadi melalui cookies untuk meningkatkan pengalaman pengguna.

Kami tidak menjual atau membagikan data Anda kepada pihak lain.

Dengan menggunakan website ini, Anda menyetujui kebijakan privasi ini.`;

  return <LegalLayout title="Privacy Policy" content={content} />;
};

export const Terms = () => {
  const content = `Terms & Conditions

Dengan menggunakan MMK.Ai, Anda setuju untuk:

1. Menggunakan layanan hanya untuk keperluan yang sah.
2. Tidak mengunggah konten ilegal, berbahaya, SARA, atau melanggar hak cipta.
3. Memahami bahwa hasil AI dapat mengandung ketidaksesuaian dan tidak selalu akurat.
4. Menggunakan website ini apa adanya tanpa jaminan teknis.

Kami berhak memperbarui syarat & ketentuan sewaktu-waktu tanpa pemberitahuan.`;

  return <LegalLayout title="Terms & Conditions" content={content} />;
};

export const Disclaimer = () => {
  const content = `Disclaimer

MMK.Ai adalah platform berbasis AI. Semua hasil generate yang dihasilkan AI tidak dijamin 100% akurat.

Kami tidak bertanggung jawab atas:
- Kesalahan teknis,
- Interpretasi hasil AI,
- Kerugian yang timbul dari penggunaan website.

Pengguna bertanggung jawab penuh atas penggunaan hasil yang dihasilkan di website ini.`;

  return <LegalLayout title="Disclaimer" content={content} />;
};

export const CookiePolicy = () => {
  const content = `Cookie Policy

Website MMK.Ai dapat menggunakan cookies untuk meningkatkan pengalaman pengguna.

Cookies membantu kami:
- Memahami perilaku pengguna,
- Mengingat preferensi,
- Mengoptimalkan performa website.

Anda dapat menonaktifkan cookies melalui pengaturan browser.`;

  return <LegalLayout title="Cookie Policy" content={content} />;
};
