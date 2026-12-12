from datetime import datetime, timedelta
from pathlib import Path

from django.core.files import File
from django.core.management.base import BaseCommand
from django.utils import timezone

from masjid.models import (
    Agenda,
    Berita,
    Layanan,
    Pengurus,
    Profil,
    TautanTerkait,
)

ASSETS_DIR = Path(__file__).resolve().parent.parent.parent / "seed_assets"


def _attach_image(field, filename: str):
    path = ASSETS_DIR / filename
    if path.exists():
        with path.open("rb") as f:
            field.save(filename, File(f), save=False)


class Command(BaseCommand):
    help = "Mengisi database dengan data riil Masjid Al Mujahidin Ketaon, Banyudono, Boyolali."

    def handle(self, *args, **options):
        self.stdout.write("Memulai seed_data Masjid Al Mujahidin Ketaon...")

        # 1. Profil (maksimal 1 baris)
        if not Profil.objects.exists():
            profil = Profil(
                nama="Masjid Al Mujahidin Ketaon",
                nama_singkat="Masjid Al Mujahidin",
                jenis="AUM lainnya",
                organisasi_induk="PCM Banyudono / PDM Boyolali",
                tagline="Pusat Ibadah, Dakwah, Pendidikan Al-Qur'an, dan Pemberdayaan Umat Desa Ketaon",
                tentang=(
                    "Masjid Al Mujahidin Ketaon adalah Amal Usaha Muhammadiyah (AUM) di bidang "
                    "dakwah dan kemasyarakatan yang berlokasi di Desa Ketaon, Kecamatan Banyudono, "
                    "Kabupaten Boyolali, Jawa Tengah. Masjid ini hadir sebagai pusat ibadah yang asri "
                    "dan nyaman, pembinaan generasi Qur'ani melalui TPA/Madin, layanan Zakat Infaq "
                    "Sedekah (ZIS), serta penggerak pemberdayaan ekonomi umat."
                ),
                sejarah=(
                    "Program Pembangunan dan Renovasi Masjid Al Mujahidin Ketaon merupakan program "
                    "jangka panjang Dewan Kemakmuran Masjid (DKM) yang direncanakan sejak tahun 2023 "
                    "dan mulai dilaksanakan secara bertahap pada tahun 2024 mengingat kebutuhan ruang "
                    "ibadah yang mendesak, khususnya saat pelaksanaan Shalat Jumat. Pada bulan September "
                    "2024 dibentuk Panitia Renovasi Pembangunan Masjid Al Mujahidin Ketaon dengan "
                    "estimasi anggaran sebesar Rp 816.477.250,-. Alhamdulillah, renovasi rampung dan "
                    "masjid diresmikan pada Agustus 2026 bersama warga dan jamaah."
                ),
                visi=(
                    "Terwujudnya Masjid Al Mujahidin Ketaon sebagai pusat ibadah yang makmur, asri, "
                    "dan nyaman serta menjadi penggerak ukhuwah Islamiyah, pendidikan karakter, dan "
                    "kemandirian umat di Desa Ketaon dan sekitarnya."
                ),
                misi=(
                    "Menyelenggarakan ibadah shalat berjamaah lima waktu dan Shalat Jumat yang khusyuk serta nyaman.\n"
                    "Mengadakan pengajian rutin mingguan dan Kajian Ahad Pagi (tafsir, hadits, fiqih, dan akhlak).\n"
                    "Menyelenggarakan pendidikan Al-Qur'an melalui Taman Pendidikan Al-Qur'an (TPA) dan Madrasah Diniyah (Madin).\n"
                    "Mengelola Zakat, Infaq, Sedekah (ZIS) dan penyaluran hewan kurban secara amanah dan transparan.\n"
                    "Mengembangkan pemberdayaan ekonomi umat dan kegiatan sosial kemasyarakatan."
                ),
                alamat="Desa Ketaon, Kecamatan Banyudono, Kabupaten Boyolali, Jawa Tengah 57373",
                telepon="08161351040",
                email="Masjidalmujahidinketaon@gmail.com",
                jam_layanan="Terbuka setiap hari 04.00 – 21.00 WIB (Sekretariat DKM & Layanan ZIS)",
                angka_1_label="Estimasi Dana Renovasi",
                angka_1_nilai="Rp 816,4 Jt",
                angka_2_label="Unsur Panitia & Pengurus",
                angka_2_nilai="35+",
                angka_3_label="Program Ibadah & Sosial",
                angka_3_nilai="4",
            )
            _attach_image(profil.gambar_utama, "hero_masjid.jpg")
            profil.save()
            self.stdout.write(self.style.SUCCESS("  + Profil Masjid Al Mujahidin Ketaon dibuat."))
        else:
            self.stdout.write("  = Profil sudah ada, dilewati.")

        # 2. Pengurus (dari halaman Susunan Panitia website resmi)
        pengurus_data = [
            ("Drs. Agus Setya Purnomo", "Penanggung Jawab (Kepala Desa Ketaon)", "2024–2029", 1),
            ("Dwi Sakti Sationo, S.Sos, M.Si", "Ketua Umum", "2024–2029", 2),
            ("Drs. Slamet Riyadi", "Ketua I (Bidang Teknik)", "2024–2029", 3),
            ("Wahyudi, S.Pd", "Ketua II (Bidang Keuangan)", "2024–2029", 4),
            ("Tony", "Sekretaris I", "2024–2029", 5),
            ("Okky Adhi Darmawan", "Sekretaris II", "2024–2029", 6),
            ("H. Ramelan", "Bendahara I", "2024–2029", 7),
            ("Tri Widodo", "Bendahara II", "2024–2029", 8),
            ("Imam Pribadi", "Koordinator Seksi Pembangunan", "2024–2029", 9),
            ("Tri Rumanto", "Koordinator Seksi Humas", "2024–2029", 10),
        ]
        if not Pengurus.objects.exists():
            for nama, jabatan, periode, urutan in pengurus_data:
                Pengurus.objects.create(
                    nama=nama, jabatan=jabatan, periode=periode, urutan=urutan
                )
            self.stdout.write(self.style.SUCCESS(f"  + {len(pengurus_data)} Pengurus dibuat."))

        # 3. Layanan / Program
        layanan_data = [
            (
                "Pengajian Rutin & Kajian Ahad Pagi",
                "Kajian rutin mingguan meliputi tafsir Al-Qur'an, hadits, fiqih, dan pembinaan akhlak untuk jamaah.",
                (
                    "Pengajian rutin diadakan setiap minggu dengan topik yang berbeda-beda, meliputi kajian "
                    "tafsir Al-Qur'an, hadits, fiqih, dan pembinaan akhlak. Kajian Ahad Pagi dan pengajian "
                    "rutin ini terbuka untuk seluruh masyarakat Desa Ketaon dan sekitarnya guna meningkatkan "
                    "pemahaman agama serta mempererat ukhuwah Islamiyah."
                ),
                "layanan_pengajian.jpg",
                1,
            ),
            (
                "Taman Pendidikan Al-Qur'an (TPA) & Madin",
                "Pembinaan baca tulis Al-Qur'an, hafalan surat pendek, dan pembentukan karakter Islami generasi muda.",
                (
                    "Masjid Al Mujahidin Ketaon menyelenggarakan Taman Pendidikan Al-Qur'an (TPA) dan "
                    "Madrasah Diniyah (Madin) sebagai sarana pendidikan agama sejak dini. Program ini "
                    "bertujuan mencetak generasi berakhlakul karimah yang cinta Al-Qur'an dan terbiasa "
                    "memakmurkan masjid."
                ),
                "berita_tpa.jpg",
                2,
            ),
            (
                "Zakat, Infaq, Sedekah (ZIS) & Kurban",
                "Layanan penerimaan dan penyaluran ZIS serta pengelolaan hewan kurban Idul Adha secara amanah.",
                (
                    "Masjid menyediakan layanan penerimaan zakat, infaq, dan sedekah (ZIS) bagi masyarakat "
                    "yang ingin menunaikan kewajiban dan berbagi dengan sesama. Dana yang terkumpul "
                    "disalurkan kepada fakir miskin, anak yatim, dan bantuan kebencanaan. Penyaluran infaq "
                    "pembangunan dapat melalui Bank Jateng Syariah No. Rek 5022133277 a.n. MASJID MUJAHIDIN "
                    "KETAON TENGAH."
                ),
                "layanan_zis.jpg",
                3,
            ),
            (
                "Pemberdayaan Ekonomi Umat & Sosial",
                "Penggerak kegiatan sosial kemasyarakatan dan pemberdayaan ekonomi jamaah berbasis masjid.",
                (
                    "Masjid Al Mujahidin berperan sebagai sarana penggerak ekonomi umat dan aktivitas religius "
                    "kemasyarakatan agar memberi manfaat lebih luas bagi kesejahteraan jamaah di dunia "
                    "maupun akhirat."
                ),
                "layanan_ekonomi.jpg",
                4,
            ),
        ]
        if not Layanan.objects.exists():
            for nama, ringkasan, deskripsi, img, urutan in layanan_data:
                obj = Layanan(
                    nama=nama,
                    ringkasan=ringkasan,
                    deskripsi=deskripsi,
                    urutan=urutan,
                )
                _attach_image(obj.gambar, img)
                obj.save()
            self.stdout.write(self.style.SUCCESS(f"  + {len(layanan_data)} Layanan/Program dibuat."))

        # 4. Berita (8 berita terbit agar pagination 6/halaman langsung teruji)
        now = timezone.now()
        berita_data = [
            (
                "Peringatan Maulid Nabi & Peresmian Masjid Al Mujahidin Ketaon",
                "Peresmian Masjid Al Mujahidin Ketaon dirangkaikan dengan Peringatan Maulid Nabi Muhammad SAW bersama warga.",
                (
                    "Alhamdulillah, rangkaian Peringatan Maulid Nabi Muhammad SAW sekaligus Peresmian Masjid "
                    "Al Mujahidin Ketaon telah diselenggarakan dengan khidmat pada Agustus 2026. Acara ini "
                    "menjadi ungkapan rasa syukur atas selesainya pembangunan dan renovasi masjid agar jamaah "
                    "dapat beribadah dengan lebih nyaman dan khusyuk."
                ),
                "berita_maulid.jpg",
                timezone.make_aware(datetime(2026, 8, 21, 9, 0)),
            ),
            (
                "Jadwal TPA Masjid Al Mujahidin Ketaon Terbaru",
                "Informasi jadwal kegiatan belajar mengaji Taman Pendidikan Al-Qur'an (TPA) Masjid Al Mujahidin Ketaon.",
                (
                    "Pengurus dan pengajar TPA Masjid Al Mujahidin Ketaon mengumumkan jadwal terbaru kegiatan "
                    "belajar membaca Al-Qur'an, hafalan doa harian, dan pembinaan akhlak bagi santri di "
                    "lingkungan Desa Ketaon, Kecamatan Banyudono."
                ),
                "berita_tpa.jpg",
                timezone.make_aware(datetime(2026, 8, 17, 15, 30)),
            ),
            (
                "Jadwal Kajian Ahad Pagi Bulan Juni 2026",
                "Daftar pemateri dan tema Kajian Ahad Pagi Masjid Al Mujahidin Ketaon selama bulan Juni 2026.",
                (
                    "DKM Masjid Al Mujahidin Ketaon merilis jadwal Kajian Ahad Pagi bulan Juni 2026. "
                    "Kajian dilaksanakan rutin setiap Ahad pagi bakda Subuh hingga selesai, terbuka bagi "
                    "seluruh jamaah Desa Ketaon dan sekitarnya."
                ),
                "berita_kajian.jpg",
                timezone.make_aware(datetime(2026, 6, 7, 6, 0)),
            ),
            (
                "Jadwal Kajian Ahad Pagi Bulan Mei 2026",
                "Rangkaian Kajian Ahad Pagi bulan Mei 2026 membahas tafsir Al-Qur'an dan fiqih ibadah.",
                (
                    "Selama bulan Mei 2026, Masjid Al Mujahidin Ketaon menyelenggarakan Kajian Ahad Pagi "
                    "dengan materi penguatan aqidah, tafsir ayat-ayat pilihan, dan fiqih keseharian."
                ),
                "layanan_pengajian.jpg",
                timezone.make_aware(datetime(2026, 5, 3, 6, 0)),
            ),
            (
                "Panitia Siap Menerima dan Menyalurkan Hewan Kurban Idul Adha 1447 H",
                "DKM Masjid Al Mujahidin Ketaon membuka pendaftaran shohibul qurban gabungan sapi maupun kambing.",
                (
                    "Assalamualaikum wr wb. Sehubungan dengan pelaksanaan Idul Adha 1447 H, DKM Masjid Al "
                    "Mujahidin Ketaon siap menerima dan menyalurkan hewan kurban dari masyarakat. Bagi "
                    "jamaah yang berkenan mengikuti gabungan sapi (patungan per jiwa Rp 3,15 juta) atau "
                    "menyerahkan hewan kurban dapat menghubungi panitia melalui kontak sekretariat masjid."
                ),
                "berita_kurban.jpg",
                timezone.make_aware(datetime(2026, 4, 3, 10, 0)),
            ),
            (
                "Pembangunan Renovasi Masjid Al Mujahidin Resmi Selesai",
                "Laporan penyelesaian pembangunan dan renovasi Masjid Al Mujahidin Ketaon kepada jamaah dan donatur.",
                (
                    "Assalamu'alaikum Warahmatullahi Wabarakatuh. Alhamdulillahi robbil 'alamiin, atas "
                    "limpahan rahmat Allah SWT serta dukungan seluruh donatur dan warga, pembangunan dan "
                    "renovasi Masjid Al Mujahidin Ketaon telah selesai dilaksanakan. Terima kasih atas "
                    "partisipasi moril maupun materil dari seluruh pihak."
                ),
                "hero_masjid.jpg",
                timezone.make_aware(datetime(2026, 3, 15, 10, 0)),
            ),
            (
                "Pengumuman Kotak Infaq Peduli Bencana Sumatera",
                "Penyaluran kotak infaq Jumat dan Ahad untuk membantu saudara terdampak bencana di Sumatera.",
                (
                    "Assalamualaikum wr wb. Insya Allah perolehan kotak infaq Masjid Al Mujahidin Ketaon "
                    "hingga Ahad 14 Desember disalurkan untuk program Peduli Bencana Sumatera. Mari "
                    "siapkan infaq terbaik untuk membantu sesama."
                ),
                "layanan_zis.jpg",
                timezone.make_aware(datetime(2025, 12, 10, 8, 0)),
            ),
            (
                "Progress Pembangunan Masjid Al Mujahidin per 12 November 2025",
                "Pemasangan paving halaman, pembuatan taman masjid, dan penataan area parkir jamaah.",
                (
                    "Alhamdulillah progress pembangunan Masjid Al Mujahidin Ketaon per 12 November 2025 "
                    "meliputi pemasangan paving halaman, pembuatan taman, dan penataan tempat parkir. "
                    "Mari ramaikan shalat berjamaah di masjid."
                ),
                "berita_progress.jpg",
                timezone.make_aware(datetime(2025, 11, 12, 16, 0)),
            ),
        ]
        if not Berita.objects.exists():
            for judul, ringkasan, isi, img, tgl in berita_data:
                obj = Berita(
                    judul=judul,
                    ringkasan=ringkasan,
                    isi=isi,
                    tanggal_terbit=tgl,
                    status_terbit="terbit",
                )
                _attach_image(obj.gambar_sampul, img)
                obj.save()
            self.stdout.write(self.style.SUCCESS(f"  + {len(berita_data)} Berita terbit dibuat."))

        # 5. Agenda (akan datang & sudah terlaksana)
        agenda_data = [
            (
                "Kajian Ahad Pagi & Sarapan Berkah Jamaah",
                now + timedelta(days=5),
                "Ruang Utama Masjid Al Mujahidin Ketaon",
                "Kajian tafsir dan pembinaan akhlak bakda Subuh, terbuka untuk umum.",
            ),
            (
                "Bimbingan Baca Al-Qur'an TPA Al Mujahidin",
                now + timedelta(days=7),
                "Serambi & Ruang Madin Masjid Al Mujahidin",
                "Kegiatan rutin TPA sore bagi santri Desa Ketaon.",
            ),
            (
                "Rapat Koordinasi Takmir & Penyaluran ZIS Bulanan",
                now + timedelta(days=12),
                "Sekretariat DKM Masjid Al Mujahidin Ketaon",
                "Evaluasi program kerja dan laporan penyaluran ZIS kepada mustahik.",
            ),
            (
                "Peringatan Maulid Nabi & Peresmian Masjid",
                timezone.make_aware(datetime(2026, 8, 21, 19, 30)),
                "Masjid Al Mujahidin Ketaon, Banyudono",
                "Peresmian hasil renovasi masjid bersama tokoh masyarakat dan jamaah.",
            ),
            (
                "Pelaksanaan Penyembelihan & Distribusi Kurban 1447 H",
                timezone.make_aware(datetime(2026, 5, 27, 7, 30)),
                "Halaman Masjid Al Mujahidin Ketaon",
                "Penyembelihan dan pendistribusian daging kurban kepada warga sekitar.",
            ),
        ]
        if not Agenda.objects.exists():
            for nama_keg, waktu, tempat, ket in agenda_data:
                Agenda.objects.create(
                    nama_kegiatan=nama_keg,
                    waktu_mulai=waktu,
                    tempat=tempat,
                    keterangan=ket,
                )
            self.stdout.write(self.style.SUCCESS(f"  + {len(agenda_data)} Agenda dibuat."))

        # 6. Tautan Terkait
        tautan_data = [
            ("Website Resmi Masjid Al Mujahidin Ketaon", "https://masjidalmujahidinketaon.com", 1),
            ("Pimpinan Pusat Muhammadiyah", "https://muhammadiyah.or.id", 2),
            ("PWM Jawa Tengah", "https://pwmjateng.com", 3),
        ]
        if not TautanTerkait.objects.exists():
            for nama, url, urutan in tautan_data:
                TautanTerkait.objects.create(nama=nama, url=url, urutan=urutan)
            self.stdout.write(self.style.SUCCESS(f"  + {len(tautan_data)} Tautan Terkait dibuat."))

        self.stdout.write(self.style.SUCCESS("seed_data selesai!"))
