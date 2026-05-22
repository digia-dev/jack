import { useState } from "react";
import { motion } from "framer-motion";
import {
  MessageSquare, AlertTriangle, Check, Loader2,
  RefreshCw, Download, Coins, Terminal, Shield
} from "lucide-react";
import { toast, ToastContainer } from "../components/Toast";
import { Modal } from "../components/Modal";
import { Button } from "../components/Button";
import { Input, Textarea } from "../components/Input";

export default function PopupsPage() {
  const [activeModal, setActiveModal] = useState<string | null>(null);

  // Checkboxes state
  const [understandDelete, setUnderstandDelete] = useState(false);
  const [understandClear, setUnderstandClear] = useState(false);
  const [dontShowExit, setDontShowExit] = useState(false);
  const [deleteLocalData, setDeleteLocalData] = useState(false);

  // Loading animation simulation state
  const [loadingPercent] = useState(68);

  const triggerToast = (type: "success" | "info" | "warning" | "error") => {
    if (type === "success") {
      toast.success("Berhasil", "Teks berhasil ditransformasi dan dimasukkan.");
    } else if (type === "info") {
      toast.info("Informasi", "Skill 'CS Responder' digunakan.");
    } else if (type === "warning") {
      toast.warning("Peringatan", "Token Anda hampir habis. Beli token sekarang.");
    } else if (type === "error") {
      toast.error("Error", "Gagal menghubungi AI. Periksa koneksi Anda.");
    }
  };

  return (
    <div className="p-6 bg-[#0A0A0C] min-h-screen text-white">
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-title-3 font-semibold flex items-center gap-2 text-white">
            <Terminal className="text-[#0A84FF]" size={20} /> Popup & Modal Gallery
          </h1>
          <p className="text-callout text-[rgba(235,235,245,0.40)]">
            Explore and trigger all 17 custom popups, loaders, and toast notification variants from the system specification.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        
        {/* Loader group */}
        <div className="p-4 rounded-xl bg-white/5 border border-white/10 backdrop-blur-md">
          <h2 className="text-headline font-semibold mb-3 text-[rgba(235,235,245,0.60)]">1. Loading & Processing</h2>
          <div className="flex flex-col gap-2">
            <Button variant="secondary" size="sm" onClick={() => setActiveModal("loading-process")}>
              A. Processing (Transformasi Teks)
            </Button>
            <Button variant="secondary" size="sm" onClick={() => setActiveModal("loading-sending")}>
              B. Mengirim ke AI
            </Button>
            <Button variant="secondary" size="sm" onClick={() => setActiveModal("loading-waiting")}>
              C. Menunggu Respons
            </Button>
            <Button variant="secondary" size="sm" onClick={() => setActiveModal("loading-replace")}>
              D. Mengganti Teks
            </Button>
            <Button variant="secondary" size="sm" onClick={() => {
              setActiveModal("loading-success");
              setTimeout(() => setActiveModal(null), 2500);
            }}>
              E. Selesai (Auto Close)
            </Button>
          </div>
        </div>

        {/* Toast trigger group */}
        <div className="p-4 rounded-xl bg-white/5 border border-white/10 backdrop-blur-md">
          <h2 className="text-headline font-semibold mb-3 text-[rgba(235,235,245,0.60)]">2. Toast Notifications</h2>
          <div className="grid grid-cols-2 gap-2">
            <Button variant="success" size="sm" onClick={() => triggerToast("success")}>Success Toast</Button>
            <Button variant="secondary" size="sm" onClick={() => triggerToast("info")}>Info Toast</Button>
            <Button variant="secondary" size="sm" onClick={() => triggerToast("warning")}>Warning Toast</Button>
            <Button variant="danger" size="sm" onClick={() => triggerToast("error")}>Error Toast</Button>
          </div>
        </div>

        {/* Skill management modals */}
        <div className="p-4 rounded-xl bg-white/5 border border-white/10 backdrop-blur-md">
          <h2 className="text-headline font-semibold mb-3 text-[rgba(235,235,245,0.60)]">Skills & Templates Modals</h2>
          <div className="flex flex-col gap-2">
            <Button variant="secondary" size="sm" onClick={() => setActiveModal("new-skill")}>3. New Skill (Buat Baru)</Button>
            <Button variant="secondary" size="sm" onClick={() => setActiveModal("edit-skill")}>4. Edit Skill</Button>
            <Button variant="danger" size="sm" onClick={() => { setUnderstandDelete(false); setActiveModal("delete-skill"); }}>5. Delete Skill (Konfirmasi)</Button>
            <Button variant="secondary" size="sm" onClick={() => setActiveModal("duplicate-skill")}>6. Duplicate Skill</Button>
            <Button variant="secondary" size="sm" onClick={() => setActiveModal("import-skill")}>7. Import Skill</Button>
            <Button variant="secondary" size="sm" onClick={() => setActiveModal("skill-info")}>16. Informasi Skill</Button>
          </div>
        </div>

        {/* System modals */}
        <div className="p-4 rounded-xl bg-white/5 border border-white/10 backdrop-blur-md">
          <h2 className="text-headline font-semibold mb-3 text-[rgba(235,235,245,0.60)]">System & Session Modals</h2>
          <div className="flex flex-col gap-2">
            <Button variant="secondary" size="sm" onClick={() => setActiveModal("token-out")}>8. Token Habis</Button>
            <Button variant="secondary" size="sm" onClick={() => { setDontShowExit(false); setActiveModal("exit-confirm"); }}>9. Konfirmasi Keluar</Button>
            <Button variant="secondary" size="sm" onClick={() => setActiveModal("update-available")}>10. Update Tersedia</Button>
            <Button variant="danger" size="sm" onClick={() => { setUnderstandClear(false); setActiveModal("clear-history"); }}>12. Clear History (Konfirmasi)</Button>
            <Button variant="secondary" size="sm" onClick={() => setActiveModal("privacy-mode")}>13. Mode Privasi (Local Mode)</Button>
            <Button variant="secondary" size="sm" onClick={() => setActiveModal("redeem-code")}>14. Redeem Code</Button>
            <Button variant="secondary" size="sm" onClick={() => setActiveModal("error-report")}>15. Laporan Error</Button>
            <Button variant="secondary" size="sm" onClick={() => { setDeleteLocalData(false); setActiveModal("logout-confirm"); }}>17. Konfirmasi Logout</Button>
          </div>
        </div>

      </div>

      <ToastContainer />

      {/* ─── MODAL SPECIFICATIONS ─── */}

      {/* 1A. Processing (Transformasi Teks) */}
      <Modal open={activeModal === "loading-process"} onClose={() => setActiveModal(null)} maxWidth="max-w-xs">
        <div className="flex flex-col items-center text-center p-4">
          <h3 className="text-title-3 font-semibold mb-2">Memproses teks Anda…</h3>
          <p className="text-footnote text-[rgba(235,235,245,0.40)] mb-6">Sedang mengirim ke AI dan mentransformasi teks.</p>
          
          <div className="relative flex items-center justify-center mb-6">
            <Loader2 className="animate-spin text-[#0A84FF]" size={68} />
            <span className="absolute font-semibold text-subheadline tabular-nums">{loadingPercent}%</span>
          </div>

          <p className="text-caption-1 text-[rgba(235,235,245,0.40)] bg-[rgba(120,120,128,0.12)] p-2.5 rounded-lg mb-6 max-w-[240px]">
            💡 <strong>Tip:</strong> Gunakan skill yang spesifik untuk hasil yang lebih akurat.
          </p>
          <span className="text-caption-2 text-[rgba(235,235,245,0.30)]">Tekan ESC untuk membatalkan</span>
        </div>
      </Modal>

      {/* 1B. Mengirim ke AI */}
      <Modal open={activeModal === "loading-sending"} onClose={() => setActiveModal(null)} maxWidth="max-w-xs">
        <div className="flex flex-col items-center text-center p-4">
          <h3 className="text-title-3 font-semibold mb-2">Mengirim ke AI…</h3>
          <p className="text-footnote text-[rgba(235,235,245,0.40)] mb-6">Mengirim teks ke model AI pilihan Anda.</p>

          <div className="flex flex-col gap-3.5 items-start w-full mb-6 bg-[rgba(120,120,128,0.12)] p-4 rounded-xl border border-white/5">
            <div className="flex items-center gap-2.5 text-subheadline text-[#30D158]">
              <span className="h-2 w-2 rounded-full bg-[#30D158]"/> Menyiapkan prompt
            </div>
            <div className="flex items-center gap-2.5 text-subheadline text-[#0A84FF]">
              <Loader2 className="animate-spin" size={14} /> Mengirim ke AI
            </div>
            <div className="flex items-center gap-2.5 text-subheadline text-[rgba(235,235,245,0.30)]">
              <span className="h-2 w-2 rounded-full bg-[rgba(235,235,245,0.18)]"/> Menunggu respons
            </div>
          </div>

          <span className="text-caption-2 text-[rgba(235,235,245,0.30)]">Tekan ESC untuk membatalkan</span>
        </div>
      </Modal>

      {/* 1C. Menunggu Respons */}
      <Modal open={activeModal === "loading-waiting"} onClose={() => setActiveModal(null)} maxWidth="max-w-xs">
        <div className="flex flex-col items-center text-center p-4">
          <h3 className="text-title-3 font-semibold mb-2">Menunggu respons AI…</h3>
          <p className="text-footnote text-[rgba(235,235,245,0.40)] mb-6">AI sedang memproses permintaan Anda.</p>

          <div className="h-20 w-20 flex items-center justify-center rounded-2xl bg-white/5 border border-white/10 mb-6">
            <RefreshCw className="animate-spin text-[#0A84FF]" size={36} />
          </div>

          <span className="text-caption-2 text-[rgba(235,235,245,0.30)]">Tekan ESC untuk membatalkan</span>
        </div>
      </Modal>

      {/* 1D. Mengganti Teks */}
      <Modal open={activeModal === "loading-replace"} onClose={() => setActiveModal(null)} maxWidth="max-w-xs">
        <div className="flex flex-col items-center text-center p-4">
          <h3 className="text-title-3 font-semibold mb-2">Mengganti teks…</h3>
          <p className="text-footnote text-[rgba(235,235,245,0.40)] mb-6">Memasukkan hasil ke aplikasi asal.</p>

          <div className="relative flex items-center justify-center mb-6">
            <Loader2 className="animate-spin text-[#30D158]" size={68} />
            <Check className="absolute text-[#30D158]" size={28} />
          </div>

          <p className="text-subheadline text-[#30D158] font-medium mb-4">Berhasil! Teks telah diganti.</p>
        </div>
      </Modal>

      {/* 1E. Selesai (Auto Close) */}
      <Modal open={activeModal === "loading-success"} onClose={() => setActiveModal(null)} maxWidth="max-w-xs">
        <div className="flex flex-col items-center text-center p-4">
          <div className="h-16 w-16 bg-[#30D158]/10 border border-[#30D158]/30 rounded-full flex items-center justify-center mb-4">
            <Check className="text-[#30D158]" size={32} />
          </div>
          <h3 className="text-title-3 font-semibold mb-1">Selesai!</h3>
          <p className="text-callout text-[rgba(235,235,245,0.40)] mb-6">Hasil berhasil dimasukkan.</p>
          
          <div className="w-full h-1 bg-[rgba(120,120,128,0.24)] rounded-full overflow-hidden mb-2">
            <motion.div initial={{width: "100%"}} animate={{width: "0%"}} transition={{duration: 2.5}} className="h-full bg-[#30D158]" />
          </div>
          <span className="text-caption-2 text-[rgba(235,235,245,0.30)]">Popup ini akan tertutup otomatis</span>
        </div>
      </Modal>

      {/* 3. New Skill */}
      <Modal open={activeModal === "new-skill"} onClose={() => setActiveModal(null)} title="Buat Skill Baru" description="Buat skill custom untuk kebutuhan spesifik Anda.">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input label="Nama Skill" placeholder="Contoh: Email Formal" />
            <div className="flex flex-col gap-1.5">
              <label className="text-footnote text-[rgba(235,235,245,0.60)] font-medium">Kategori</label>
              <select className="h-9 rounded-lg bg-[rgba(118,118,128,0.24)] border border-white/10 px-3 text-subheadline text-white">
                <option>Pilih Kategori</option>
                <option>Customer Service</option>
                <option>Writing</option>
                <option>Formatting</option>
              </select>
            </div>
          </div>
          <Input label="Deskripsi (Opsional)" placeholder="Jelaskan kegunaan skill ini..." hint="0/100" />
          <Textarea label="System Prompt" placeholder="Tulis instruksi untuk AI. Semakin detail, semakin baik hasilnya." hint="0/2000" />
          
          <div className="flex flex-col gap-1.5">
            <label className="text-footnote text-[rgba(235,235,245,0.60)] font-medium">Model AI</label>
            <select className="h-9 rounded-lg bg-[rgba(118,118,128,0.24)] border border-white/10 px-3 text-subheadline text-white">
              <option>GPT-4o (Direkomendasikan)</option>
              <option>Claude 3.5 Sonnet</option>
              <option>Ollama (Local Mode)</option>
            </select>
          </div>

          <div className="flex justify-between items-center pt-3 border-t border-[rgba(84,84,88,0.35)]">
            <Button variant="secondary" onClick={() => setActiveModal(null)}>Batal</Button>
            <Button variant="primary" onClick={() => { setActiveModal(null); toast.success("Sukses", "Skill baru berhasil dibuat!"); }}>Simpan Skill</Button>
          </div>
        </div>
      </Modal>

      {/* 4. Edit Skill */}
      <Modal open={activeModal === "edit-skill"} onClose={() => setActiveModal(null)} title="Edit Skill" description="Ubah pengaturan skill Anda.">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input label="Nama Skill" defaultValue="CS Responder" />
            <div className="flex flex-col gap-1.5">
              <label className="text-footnote text-[rgba(235,235,245,0.60)] font-medium">Kategori</label>
              <select className="h-9 rounded-lg bg-[rgba(118,118,128,0.24)] border border-white/10 px-3 text-subheadline text-white" defaultValue="cs">
                <option value="cs">Customer Service</option>
                <option>Writing</option>
                <option>Formatting</option>
              </select>
            </div>
          </div>
          <Input label="Deskripsi (Opsional)" defaultValue="Skill untuk membuat balasan customer service yang sopan, empatik, dan profesional." hint="87/100" />
          <Textarea label="System Prompt" defaultValue="Anda adalah customer service profesional. Balas pelanggan dengan sopan, empatik, dan solutif. Gunakan bahasa yang mudah dipahami dan positif." hint="142/2000" />
          
          <div className="flex justify-between items-center pt-3 border-t border-[rgba(84,84,88,0.35)]">
            <Button variant="secondary" onClick={() => setActiveModal(null)}>Batal</Button>
            <Button variant="primary" onClick={() => { setActiveModal(null); toast.success("Sukses", "Skill berhasil diperbarui!"); }}>Simpan Perubahan</Button>
          </div>
        </div>
      </Modal>

      {/* 5. Delete Skill */}
      <Modal open={activeModal === "delete-skill"} onClose={() => setActiveModal(null)}>
        <div className="flex flex-col items-center text-center p-4">
          <div className="h-14 w-14 bg-[#FF453A]/10 border border-[#FF453A]/30 rounded-full flex items-center justify-center mb-4 text-[#FF453A]">
            <AlertTriangle size={28} />
          </div>
          <h3 className="text-title-3 font-semibold mb-2">Hapus Skill?</h3>
          <p className="text-callout text-[rgba(235,235,245,0.60)] mb-6">
            Skill "CS Responder" akan dihapus secara permanen. Tindakan ini tidak dapat dibatalkan.
          </p>

          <label className="flex items-center gap-2.5 mb-6 text-subheadline text-[rgba(235,235,245,0.60)] cursor-default">
            <input type="checkbox" checked={understandDelete} onChange={(e) => setUnderstandDelete(e.target.checked)} className="rounded bg-white/5 border-white/10" />
            Saya memahami, hapus skill ini
          </label>

          <div className="flex gap-3 w-full">
            <Button variant="secondary" className="flex-1" onClick={() => setActiveModal(null)}>Batal</Button>
            <Button variant="danger" className="flex-1" disabled={!understandDelete} onClick={() => { setActiveModal(null); toast.success("Sukses", "Skill berhasil dihapus."); }}>
              Hapus Permanen
            </Button>
          </div>
        </div>
      </Modal>

      {/* 6. Duplicate Skill */}
      <Modal open={activeModal === "duplicate-skill"} onClose={() => setActiveModal(null)} title="Duplikat Skill" description="Buat salinan dari skill 'CS Responder'?">
        <div className="space-y-4">
          <Input label="Nama Skill Baru" defaultValue="CS Responder (Copy)" />
          <div className="flex justify-end gap-3 pt-3 border-t border-[rgba(84,84,88,0.35)]">
            <Button variant="secondary" onClick={() => setActiveModal(null)}>Batal</Button>
            <Button variant="primary" onClick={() => { setActiveModal(null); toast.success("Sukses", "Skill berhasil diduplikat."); }}>Duplikat</Button>
          </div>
        </div>
      </Modal>

      {/* 7. Import Skill */}
      <Modal open={activeModal === "import-skill"} onClose={() => setActiveModal(null)} title="Impor Skill" description="Impor skill dari file JSON.">
        <div className="space-y-5">
          <div className="border border-dashed border-white/20 rounded-2xl p-8 flex flex-col items-center justify-center text-center bg-white/5 hover:bg-white/10 transition-colors">
            <Download className="text-[#0A84FF] mb-3" size={32} />
            <p className="text-subheadline text-white font-medium">Drag & drop file JSON di sini</p>
            <p className="text-caption-2 text-[rgba(235,235,245,0.30)] my-1.5">atau</p>
            <Button variant="secondary" size="sm">Pilih File</Button>
            <p className="text-caption-2 text-[rgba(235,235,245,0.30)] mt-4">Format: .json (maks. 2MB)</p>
          </div>
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setActiveModal(null)}>Batal</Button>
          </div>
        </div>
      </Modal>

      {/* 8. Token Habis */}
      <Modal open={activeModal === "token-out"} onClose={() => setActiveModal(null)}>
        <div className="flex flex-col items-center text-center p-4">
          <div className="h-14 w-14 bg-[#FF9F0A]/10 border border-[#FF9F0A]/30 rounded-full flex items-center justify-center mb-4 text-[#FF9F0A]">
            <Coins size={28} />
          </div>
          <h3 className="text-title-3 font-semibold mb-2">Token Habis!</h3>
          <p className="text-callout text-[rgba(235,235,245,0.60)] mb-6">
            Token Anda telah habis. Beli token untuk melanjutkan penggunaan Jack.
          </p>

          <div className="flex flex-col gap-2 items-start w-full mb-6 bg-[rgba(120,120,128,0.12)] p-4 rounded-xl text-footnote text-[rgba(235,235,245,0.60)]">
            <div className="flex items-center gap-2"><Check size={12} className="text-[#30D158]"/> Beli token sekarang dan dapatkan bonus</div>
            <div className="flex items-center gap-2"><Check size={12} className="text-[#30D158]"/> Pembayaran aman via Midtrans</div>
            <div className="flex items-center gap-2"><Check size={12} className="text-[#30D158]"/> Berbagai metode pembayaran tersedia</div>
          </div>

          <div className="flex flex-col gap-2 w-full">
            <Button variant="primary" onClick={() => { setActiveModal(null); alert("Opening billing page..."); }}>Beli Token Sekarang</Button>
            <Button variant="secondary" onClick={() => setActiveModal(null)}>Nanti Saja</Button>
          </div>
        </div>
      </Modal>

      {/* 9. Konfirmasi Keluar */}
      <Modal open={activeModal === "exit-confirm"} onClose={() => setActiveModal(null)} title="Keluar dari Jack?" description="Jack akan tetap berjalan di background. Anda dapat memunculkannya kembali dari system tray.">
        <div className="space-y-5">
          <label className="flex items-center gap-2.5 text-subheadline text-[rgba(235,235,245,0.60)] cursor-default">
            <input type="checkbox" checked={dontShowExit} onChange={(e) => setDontShowExit(e.target.checked)} className="rounded bg-white/5 border-white/10" />
            Jangan tampilkan lagi
          </label>
          <div className="flex gap-3">
            <Button variant="secondary" className="flex-1" onClick={() => { setActiveModal(null); toast.info("Minimized", "Jack berjalan di system tray."); }}>Minimize to Tray</Button>
            <Button variant="danger" className="flex-1" onClick={() => alert("Exiting application...")}>Keluar Aplikasi</Button>
          </div>
        </div>
      </Modal>

      {/* 10. Update Tersedia */}
      <Modal open={activeModal === "update-available"} onClose={() => setActiveModal(null)} title="Update Tersedia" description="Versi baru Jack telah tersedia untuk diunduh.">
        <div className="space-y-4">
          <div className="bg-[rgba(120,120,128,0.12)] p-4 rounded-xl border border-white/5 text-subheadline">
            <p className="font-semibold text-white mb-1">Versi v1.2.0</p>
            <p className="text-caption-2 text-[rgba(235,235,245,0.40)] mb-3">Yang baru:</p>
            <ul className="list-disc pl-4 space-y-1 text-footnote text-[rgba(235,235,245,0.60)]">
              <li>Performa lebih cepat</li>
              <li>Perbaikan bug</li>
              <li>Fitur baru</li>
            </ul>
          </div>
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setActiveModal(null)}>Nanti</Button>
            <Button variant="primary" onClick={() => { setActiveModal(null); toast.success("Updating", "Mengunduh update..."); }}>Update Sekarang</Button>
          </div>
        </div>
      </Modal>

      {/* 12. Clear History */}
      <Modal open={activeModal === "clear-history"} onClose={() => setActiveModal(null)}>
        <div className="flex flex-col items-center text-center p-4">
          <div className="h-14 w-14 bg-[#FF453A]/10 border border-[#FF453A]/30 rounded-full flex items-center justify-center mb-4 text-[#FF453A]">
            <AlertTriangle size={28} />
          </div>
          <h3 className="text-title-3 font-semibold mb-2">Hapus Semua History?</h3>
          <p className="text-callout text-[rgba(235,235,245,0.60)] mb-6">
            Semua riwayat transformasi akan dihapus secara permanen.
          </p>

          <label className="flex items-center gap-2.5 mb-6 text-subheadline text-[rgba(235,235,245,0.60)] cursor-default">
            <input type="checkbox" checked={understandClear} onChange={(e) => setUnderstandClear(e.target.checked)} className="rounded bg-white/5 border-white/10" />
            Saya memahami, hapus semua
          </label>

          <div className="flex gap-3 w-full">
            <Button variant="secondary" className="flex-1" onClick={() => setActiveModal(null)}>Batal</Button>
            <Button variant="danger" className="flex-1" disabled={!understandClear} onClick={() => { setActiveModal(null); toast.success("Sukses", "History telah dibersihkan."); }}>
              Hapus Semua
            </Button>
          </div>
        </div>
      </Modal>

      {/* 13. Mode Privasi */}
      <Modal open={activeModal === "privacy-mode"} onClose={() => setActiveModal(null)}>
        <div className="flex flex-col items-center text-center p-4">
          <div className="h-14 w-14 bg-[#0A84FF]/10 border border-[#0A84FF]/30 rounded-full flex items-center justify-center mb-4 text-[#0A84FF]">
            <Shield size={28} />
          </div>
          <h3 className="text-title-3 font-semibold mb-2">Aktifkan Mode Privasi?</h3>
          <p className="text-callout text-[rgba(235,235,245,0.60)] mb-6">
            Semua data akan diproses secara lokal menggunakan Ollama. Tidak ada data yang dikirim ke server.
          </p>

          <div className="flex flex-col gap-2 items-start w-full mb-6 bg-[rgba(120,120,128,0.12)] p-4 rounded-xl text-footnote text-[rgba(235,235,245,0.60)]">
            <div className="flex items-center gap-2"><Check size={12} className="text-[#30D158]"/> 100% Privasi</div>
            <div className="flex items-center gap-2"><Check size={12} className="text-[#30D158]"/> Memerlukan Ollama terinstall</div>
            <div className="flex items-center gap-2"><Check size={12} className="text-[#30D158]"/> Model AI berjalan di perangkat Anda</div>
          </div>

          <div className="flex flex-col gap-2 w-full">
            <Button variant="primary" onClick={() => { setActiveModal(null); toast.success("Privasi Aktif", "Mode privasi telah diaktifkan."); }}>Aktifkan Mode Privasi</Button>
            <Button variant="secondary" onClick={() => setActiveModal(null)}>Pelajari Lebih Lanjut</Button>
          </div>
        </div>
      </Modal>

      {/* 14. Redeem Code */}
      <Modal open={activeModal === "redeem-code"} onClose={() => setActiveModal(null)} title="Redeem Code" description="Masukkan kode voucher atau promo Anda.">
        <div className="space-y-4">
          <Input label="Masukkan kode di sini" placeholder="Contoh: JACK100K" hint="Kode tidak valid atau sudah digunakan." />
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setActiveModal(null)}>Batal</Button>
            <Button variant="primary" onClick={() => { setActiveModal(null); toast.success("Sukses", "Voucher berhasil dicairkan!"); }}>Redeem</Button>
          </div>
        </div>
      </Modal>

      {/* 15. Laporan Error */}
      <Modal open={activeModal === "error-report"} onClose={() => setActiveModal(null)} title="Terjadi Kesalahan" description="Jack mengalami error yang tidak terduga. Apakah Anda ingin mengirim laporan untuk membantu kami memperbaikinya?">
        <div className="space-y-4">
          <label className="flex items-center gap-2.5 text-subheadline text-[rgba(235,235,245,0.60)] cursor-default">
            <input type="checkbox" className="rounded bg-white/5 border-white/10" />
            Sertakan screenshot (opsional)
          </label>
          <div className="flex gap-3">
            <Button variant="secondary" className="flex-1" onClick={() => setActiveModal(null)}>Jangan Kirim</Button>
            <Button variant="primary" className="flex-1" onClick={() => { setActiveModal(null); toast.success("Kirim", "Laporan error telah dikirim."); }}>Kirim Laporan</Button>
          </div>
        </div>
      </Modal>

      {/* 16. Informasi Skill */}
      <Modal open={activeModal === "skill-info"} onClose={() => setActiveModal(null)} title="Tentang Skill Ini">
        <div className="space-y-5">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 bg-[#0A84FF] rounded-xl flex items-center justify-center">
              <MessageSquare size={20} className="text-white" />
            </div>
            <div>
              <p className="text-subheadline font-semibold">CS Responder</p>
              <p className="text-caption-2 text-[rgba(235,235,245,0.40)]">Kategori: Customer Service</p>
            </div>
          </div>
          
          <div className="bg-[rgba(120,120,128,0.12)] p-4 rounded-xl border border-white/5 space-y-2 text-footnote text-[rgba(235,235,245,0.60)]">
            <div className="flex justify-between"><span>Dibuat oleh</span><span className="text-white">Anda</span></div>
            <div className="flex justify-between"><span>Dibuat pada</span><span className="text-white">22 Mei 2026</span></div>
            <div className="flex justify-between"><span>Terakhir diubah</span><span className="text-white">22 Mei 2026</span></div>
            <div className="flex justify-between"><span>Digunakan</span><span className="text-white font-mono">432 kali</span></div>
          </div>

          <div className="flex justify-end">
            <Button variant="secondary" onClick={() => setActiveModal(null)}>Tutup</Button>
          </div>
        </div>
      </Modal>

      {/* 17. Konfirmasi Logout */}
      <Modal open={activeModal === "logout-confirm"} onClose={() => setActiveModal(null)} title="Logout Akun?" description="Anda akan logout dari akun Jack Anda.">
        <div className="space-y-4">
          <label className="flex items-center gap-2.5 text-subheadline text-[rgba(235,235,245,0.60)] cursor-default">
            <input type="checkbox" checked={deleteLocalData} onChange={(e) => setDeleteLocalData(e.target.checked)} className="rounded bg-white/5 border-white/10" />
            Hapus data lokal
          </label>
          <p className="text-caption-2 text-[rgba(235,235,245,0.30)]">Anda perlu login kembali untuk menggunakan Jack.</p>
          
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setActiveModal(null)}>Batal</Button>
            <Button variant="danger" onClick={() => alert("Logging out...")}>Logout</Button>
          </div>
        </div>
      </Modal>

    </div>
  );
}
