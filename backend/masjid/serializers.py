from rest_framework import serializers

from .models import (
    Agenda,
    Berita,
    Layanan,
    Pengurus,
    PesanMasuk,
    Profil,
    TautanTerkait,
)


class ProfilSerializer(serializers.ModelSerializer):
    misi_list = serializers.SerializerMethodField()
    angka_penting = serializers.SerializerMethodField()

    class Meta:
        model = Profil
        fields = [
            "id",
            "nama",
            "nama_singkat",
            "jenis",
            "organisasi_induk",
            "tagline",
            "tentang",
            "sejarah",
            "visi",
            "misi",
            "misi_list",
            "alamat",
            "telepon",
            "email",
            "jam_layanan",
            "gambar_utama",
            "angka_1_label",
            "angka_1_nilai",
            "angka_2_label",
            "angka_2_nilai",
            "angka_3_label",
            "angka_3_nilai",
            "angka_penting",
        ]

    def get_misi_list(self, obj) -> list[str]:
        return [line.strip() for line in obj.misi.splitlines() if line.strip()]

    def get_angka_penting(self, obj) -> list[dict[str, str]]:
        return [
            {"label": obj.angka_1_label, "nilai": obj.angka_1_nilai},
            {"label": obj.angka_2_label, "nilai": obj.angka_2_nilai},
            {"label": obj.angka_3_label, "nilai": obj.angka_3_nilai},
        ]


class PengurusSerializer(serializers.ModelSerializer):
    class Meta:
        model = Pengurus
        fields = ["id", "nama", "jabatan", "periode", "foto", "urutan"]


class LayananSerializer(serializers.ModelSerializer):
    class Meta:
        model = Layanan
        fields = ["id", "nama", "slug", "ringkasan", "deskripsi", "gambar", "urutan"]


class BeritaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Berita
        fields = [
            "id",
            "judul",
            "slug",
            "ringkasan",
            "isi",
            "gambar_sampul",
            "tanggal_terbit",
            "status_terbit",
        ]
        read_only_fields = ["slug"]

    def validate_judul(self, value: str) -> str:
        cleaned = value.strip()
        if len(cleaned) < 5:
            raise serializers.ValidationError("Judul berita minimal 5 karakter.")
        return cleaned

    def validate_gambar_sampul(self, value):
        max_bytes = 4 * 1024 * 1024
        if value and value.size > max_bytes:
            raise serializers.ValidationError("Ukuran gambar sampul maksimal 4 MB.")
        return value


class AgendaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Agenda
        fields = ["id", "nama_kegiatan", "waktu_mulai", "tempat", "keterangan"]


class PesanMasukSerializer(serializers.ModelSerializer):
    class Meta:
        model = PesanMasuk
        fields = [
            "id",
            "nama",
            "email",
            "subjek",
            "pesan",
            "waktu_kirim",
            "sudah_dibaca",
        ]
        read_only_fields = ["id", "waktu_kirim", "sudah_dibaca"]

    def validate_nama(self, value: str) -> str:
        cleaned = value.strip()
        if len(cleaned) < 2:
            raise serializers.ValidationError("Nama minimal 2 karakter.")
        return cleaned

    def validate_pesan(self, value: str) -> str:
        cleaned = value.strip()
        if len(cleaned) < 20:
            raise serializers.ValidationError(
                "Pesan minimal harus terdiri dari 20 karakter."
            )
        return cleaned


class KelolaPesanSerializer(serializers.ModelSerializer):
    class Meta:
        model = PesanMasuk
        fields = [
            "id",
            "nama",
            "email",
            "subjek",
            "pesan",
            "waktu_kirim",
            "sudah_dibaca",
        ]
        read_only_fields = ["id", "nama", "email", "subjek", "pesan", "waktu_kirim"]


class TautanTerkaitSerializer(serializers.ModelSerializer):
    class Meta:
        model = TautanTerkait
        fields = ["id", "nama", "url", "urutan"]
