import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Kebijakan Privasi',
  description:
    'Kebijakan privasi SportEvent ID: data yang dikumpulkan, cookie analitik (Google Tag Manager, Google Analytics, Vercel Analytics), dan cara menghubungi kami.',
  alternates: { canonical: '/privasi' },
};

export default function PrivasiPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-text mb-1">Kebijakan Privasi</h1>
      <p className="text-text-muted text-sm mb-8">Terakhir diperbarui: 3 Desember 2026</p>
      <div className="space-y-6">
        <section className="glass rounded-2xl p-6 sm:p-8">
          <h2 className="text-lg font-semibold text-text mb-2">Data yang kami kumpulkan</h2>
          <p className="text-text-muted text-sm leading-relaxed">
            SportEvent ID tidak punya akun, formulir, atau kolom komentar. Kami tidak meminta nama, email, atau data pribadi
            lain. Data yang terkumpul hanya data penggunaan anonim dari layanan analitik di bawah.
          </p>
        </section>
        <section className="glass rounded-2xl p-6 sm:p-8">
          <h2 className="text-lg font-semibold text-text mb-2">Cookie dan analitik</h2>
          <ul className="list-disc pl-5 space-y-1 text-text-muted text-sm leading-relaxed">
            <li>Google Tag Manager dan Google Analytics: mencatat halaman yang dibuka, jenis perangkat, browser, dan perkiraan lokasi lewat cookie.</li>
            <li>Vercel Analytics: statistik kunjungan dan performa halaman.</li>
          </ul>
          <p className="text-text-muted text-sm leading-relaxed mt-3">
            Kamu bisa menolak atau menghapus cookie lewat pengaturan browser. Situs tetap bisa dipakai tanpa cookie.
          </p>
          <p className="text-text-muted text-sm leading-relaxed mt-3">
            Pilihan tema tampilan disimpan di localStorage browser dan tidak dikirim ke server kami. Ikon penanda di peta dimuat dari unpkg.com, sehingga alamat IP kamu terlihat oleh layanan tersebut.
          </p>
        </section>
        <section className="glass rounded-2xl p-6 sm:p-8">
          <h2 className="text-lg font-semibold text-text mb-2">Kontak</h2>
          <p className="text-text-muted text-sm leading-relaxed">
            Pertanyaan tentang privasi bisa dikirim ke{' '}
            <a href="mailto:ganoolmovie5th@gmail.com" className="text-primary-light hover:underline">ganoolmovie5th@gmail.com</a>.
          </p>
        </section>
      </div>
    </div>
  );
}
