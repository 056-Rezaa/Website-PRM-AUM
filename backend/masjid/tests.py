from datetime import timedelta

from django.contrib.auth import get_user_model
from django.core.files.uploadedfile import SimpleUploadedFile
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APITestCase

from .models import (
    Agenda,
    Berita,
    Layanan,
    Pengurus,
    PesanMasuk,
    Profil,
    TautanTerkait,
)

User = get_user_model()


class MasjidAPITests(APITestCase):
    def setUp(self):
        self.profil = Profil.objects.create(
            nama="Masjid Al Mujahidin Ketaon",
            nama_singkat="Masjid Al Mujahidin",
            jenis="AUM lainnya",
            organisasi_induk="PCM Banyudono / PDM Boyolali",
            tagline="Pusat Ibadah, Dakwah, dan Pemberdayaan Umat Desa Ketaon",
            tentang="Masjid Al Mujahidin terletak di Desa Ketaon, Kec. Banyudono, Boyolali.",
            sejarah="Dibangun dan direnovasi bersama masyarakat Ketaon sejak 2024.",
            visi="Menjadi masjid yang makmur, asri, dan mencerahkan umat.",
            misi="Menyelenggarakan shalat berjamaah.\nMengelola kajian rutin dan TPA.",
            alamat="Desa Ketaon, Kecamatan Banyudono, Kabupaten Boyolali, Jawa Tengah 57373",
            telepon="08161351040",
            email="Masjidalmujahidinketaon@gmail.com",
            jam_layanan="Setiap hari 04.00 - 21.00 WIB",
            angka_1_label="Estimasi Dana Renovasi",
            angka_1_nilai="Rp 816,4 Jt",
            angka_2_label="Panitia & Pengurus",
            angka_2_nilai="35+",
            angka_3_label="Program Utama",
            angka_3_nilai="4",
        )
        self.pengurus = Pengurus.objects.create(
            nama="Dwi Sakti Sationo, S.Sos, M.Si",
            jabatan="Ketua Umum",
            periode="2024-2029",
            urutan=1,
        )
        self.layanan = Layanan.objects.create(
            nama="Pengajian Rutin",
            ringkasan="Kajian tafsir, hadits, fiqih, dan pembinaan akhlak mingguan.",
            deskripsi="Pengajian rutin diadakan setiap pekan untuk seluruh jamaah.",
            urutan=1,
        )
        self.berita_terbit = Berita.objects.create(
            judul="Peringatan Maulid Nabi & Peresmian Masjid",
            ringkasan="Peresmian masjid setelah renovasi.",
            isi="Alhamdulillah renovasi Masjid Al Mujahidin Ketaon telah selesai.",
            tanggal_terbit=timezone.now() - timedelta(days=1),
            status_terbit="terbit",
        )
        self.berita_draf = Berita.objects.create(
            judul="Berita Draf Internal Pengurus",
            ringkasan="Belum diterbitkan.",
            isi="Isi draf berita.",
            tanggal_terbit=timezone.now() - timedelta(days=1),
            status_terbit="draf",
        )
        self.berita_masa_depan = Berita.objects.create(
            judul="Berita Terjadwal Masa Depan",
            ringkasan="Akan terbit nanti.",
            isi="Isi berita masa depan.",
            tanggal_terbit=timezone.now() + timedelta(days=5),
            status_terbit="terbit",
        )
        self.agenda_datang = Agenda.objects.create(
            nama_kegiatan="Kajian Ahad Pagi",
            waktu_mulai=timezone.now() + timedelta(days=3),
            tempat="Masjid Al Mujahidin Ketaon",
            keterangan="Terbuka untuk umum.",
        )
        self.agenda_selesai = Agenda.objects.create(
            nama_kegiatan="Kerja Bakti Masjid",
            waktu_mulai=timezone.now() - timedelta(days=3),
            tempat="Halaman Masjid",
            keterangan="Telah terlaksana.",
        )
        self.tautan = TautanTerkait.objects.create(
            nama="PP Muhammadiyah",
            url="https://muhammadiyah.or.id",
            urutan=1,
        )

        self.staff_user = User.objects.create_user(
            username="pengurus",
            password="PasswordKuat123!",
            is_staff=True,
        )
        self.regular_user = User.objects.create_user(
            username="jamaah",
            password="PasswordKuat123!",
            is_staff=False,
        )

    def test_1_semua_endpoint_publik_200(self):
        endpoints = [
            "/api/profil/",
            "/api/pengurus/",
            "/api/layanan/",
            f"/api/layanan/{self.layanan.slug}/",
            "/api/berita/",
            f"/api/berita/{self.berita_terbit.slug}/",
            "/api/agenda/?waktu=akan-datang",
            "/api/agenda/?waktu=selesai",
            "/api/tautan/",
            "/api/jadwal-adzan/",
            "/api/schema/",
            "/api/docs/",
        ]
        for url in endpoints:
            resp = self.client.get(url)
            self.assertEqual(resp.status_code, status.HTTP_200_OK, f"Failed on {url}")

    def test_2_berita_draf_dan_masa_depan_tersembunyi_dan_404(self):
        list_resp = self.client.get("/api/berita/")
        self.assertEqual(list_resp.status_code, status.HTTP_200_OK)
        slugs = [item["slug"] for item in list_resp.data["results"]]
        self.assertIn(self.berita_terbit.slug, slugs)
        self.assertNotIn(self.berita_draf.slug, slugs)
        self.assertNotIn(self.berita_masa_depan.slug, slugs)

        draf_detail = self.client.get(f"/api/berita/{self.berita_draf.slug}/")
        self.assertEqual(draf_detail.status_code, status.HTTP_404_NOT_FOUND)

        future_detail = self.client.get(f"/api/berita/{self.berita_masa_depan.slug}/")
        self.assertEqual(future_detail.status_code, status.HTTP_404_NOT_FOUND)

    def test_3_post_pesan_valid_201_tersimpan(self):
        payload = {
            "nama": "Ahmad Fauzi",
            "email": "ahmad@example.com",
            "subjek": "Tanya Jadwal Kajian",
            "pesan": "Assalamualaikum, apakah kajian Ahad pagi terbuka untuk umum?",
        }
        resp = self.client.post("/api/pesan/", payload, format="json")
        self.assertEqual(resp.status_code, status.HTTP_201_CREATED)
        self.assertEqual(PesanMasuk.objects.count(), 1)
        self.assertFalse(PesanMasuk.objects.first().sudah_dibaca)

    def test_4_post_pesan_tidak_valid_400(self):
        payload = {
            "nama": "A",
            "email": "bukan-email",
            "subjek": "Halo",
            "pesan": "Terlalu pendek",
        }
        resp = self.client.post("/api/pesan/", payload, format="json")
        self.assertEqual(resp.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("pesan", resp.data)
        self.assertIn("email", resp.data)

    def test_5_kelola_berita_tanpa_token_401(self):
        resp = self.client.get("/api/kelola/berita/")
        self.assertEqual(resp.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_6_kelola_berita_staf_201_dan_non_staf_403(self):
        # Non-staf login -> 403
        token_regular = self.client.post(
            "/api/auth/token/",
            {"username": "jamaah", "password": "PasswordKuat123!"},
            format="json",
        ).data["access"]
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {token_regular}")
        resp_forbidden = self.client.post(
            "/api/kelola/berita/",
            {
                "judul": "Berita Uji Non Staf",
                "ringkasan": "Ringkasan uji",
                "isi": "Isi berita uji",
                "status_terbit": "draf",
            },
            format="json",
        )
        self.assertEqual(resp_forbidden.status_code, status.HTTP_403_FORBIDDEN)

        # Staf login -> 201
        token_staff = self.client.post(
            "/api/auth/token/",
            {"username": "pengurus", "password": "PasswordKuat123!"},
            format="json",
        ).data["access"]
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {token_staff}")

        # Minimal 1x1 GIF for multipart upload test
        tiny_gif = SimpleUploadedFile(
            "sampul.gif",
            b"GIF89a\x01\x00\x01\x00\x80\x00\x00\x00\x00\x00\xff\xff\xff!\xf9\x04\x01\x00\x00\x00\x00,\x00\x00\x00\x00\x01\x00\x01\x00\x00\x02\x02D\x01\x00;",
            content_type="image/gif",
        )
        resp_created = self.client.post(
            "/api/kelola/berita/",
            {
                "judul": "Berita Uji Staf Masjid",
                "ringkasan": "Ringkasan berita baru",
                "isi": "Isi lengkap berita baru masjid al mujahidin.",
                "status_terbit": "terbit",
                "gambar_sampul": tiny_gif,
            },
            format="multipart",
        )
        self.assertEqual(resp_created.status_code, status.HTTP_201_CREATED)
        self.assertIn("http://testserver/media/", resp_created.data["gambar_sampul"])

    def test_7_slug_unik_untuk_judul_sama_dan_tandai_pesan_dibaca(self):
        b1 = Berita.objects.create(
            judul="Kajian Rutin",
            ringkasan="R1",
            isi="I1",
            status_terbit="terbit",
        )
        b2 = Berita.objects.create(
            judul="Kajian Rutin",
            ringkasan="R2",
            isi="I2",
            status_terbit="terbit",
        )
        self.assertNotEqual(b1.slug, b2.slug)

        pesan = PesanMasuk.objects.create(
            nama="Budi Santoso",
            email="budi@example.com",
            subjek="Infaq Masjid",
            pesan="Saya ingin menanyakan rekening resmi infaq pembangunan masjid.",
        )
        token_staff = self.client.post(
            "/api/auth/token/",
            {"username": "pengurus", "password": "PasswordKuat123!"},
            format="json",
        ).data["access"]
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {token_staff}")
        resp = self.client.post(f"/api/kelola/pesan/{pesan.id}/tandai-dibaca/")
        self.assertEqual(resp.status_code, status.HTTP_200_OK)
        pesan.refresh_from_db()
        self.assertTrue(pesan.sudah_dibaca)
