import requests
from django.core.cache import cache
from django.utils import timezone
from drf_spectacular.utils import OpenApiParameter, extend_schema
from rest_framework import filters, mixins, status, viewsets
from rest_framework.decorators import action
from rest_framework.pagination import PageNumberPagination
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle
from rest_framework.views import APIView

from .models import (
    Agenda,
    Berita,
    Layanan,
    Pengurus,
    PesanMasuk,
    Profil,
    TautanTerkait,
)
from .permissions import IsStaffUser
from .serializers import (
    AgendaSerializer,
    BeritaSerializer,
    KelolaPesanSerializer,
    LayananSerializer,
    PengurusSerializer,
    PesanMasukSerializer,
    ProfilSerializer,
    TautanTerkaitSerializer,
)


class BeritaPagination(PageNumberPagination):
    page_size = 6
    page_size_query_param = "page_size"
    max_page_size = 24


class PesanRateThrottle(AnonRateThrottle):
    scope = "pesan"


class ProfilView(APIView):
    """Mengembalikan profil organisasi (objek tunggal)."""

    permission_classes = [AllowAny]

    @extend_schema(responses=ProfilSerializer)
    def get(self, request):
        profil = Profil.objects.first()
        if not profil:
            return Response(
                {"detail": "Profil belum tersedia."},
                status=status.HTTP_404_NOT_FOUND,
            )
        serializer = ProfilSerializer(profil, context={"request": request})
        return Response(serializer.data)


class PengurusViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Pengurus.objects.all()
    serializer_class = PengurusSerializer
    permission_classes = [AllowAny]


class LayananViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Layanan.objects.all()
    serializer_class = LayananSerializer
    permission_classes = [AllowAny]
    lookup_field = "slug"


class BeritaViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = BeritaSerializer
    permission_classes = [AllowAny]
    pagination_class = BeritaPagination
    filter_backends = [filters.SearchFilter]
    search_fields = ["judul", "ringkasan", "isi"]
    lookup_field = "slug"

    def get_queryset(self):
        return Berita.terbit_objects.all()


class AgendaViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = AgendaSerializer
    permission_classes = [AllowAny]

    @extend_schema(
        parameters=[
            OpenApiParameter(
                name="waktu",
                description="Filter agenda: 'akan-datang' atau 'selesai'",
                required=False,
                type=str,
            )
        ]
    )
    def list(self, request, *args, **kwargs):
        return super().list(request, *args, **kwargs)

    def get_queryset(self):
        qs = Agenda.objects.all()
        waktu = self.request.query_params.get("waktu")
        now = timezone.now()
        if waktu == "akan-datang":
            return qs.filter(waktu_mulai__gte=now).order_by("waktu_mulai", "id")
        if waktu == "selesai":
            return qs.filter(waktu_mulai__lt=now).order_by("-waktu_mulai", "-id")
        return qs


class TautanTerkaitViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = TautanTerkait.objects.all()
    serializer_class = TautanTerkaitSerializer
    permission_classes = [AllowAny]


class PesanMasukViewSet(mixins.CreateModelMixin, viewsets.GenericViewSet):
    queryset = PesanMasuk.objects.all()
    serializer_class = PesanMasukSerializer
    permission_classes = [AllowAny]
    throttle_classes = [PesanRateThrottle]


class KelolaBeritaViewSet(viewsets.ModelViewSet):
    queryset = Berita.objects.all()
    serializer_class = BeritaSerializer
    permission_classes = [IsStaffUser]
    parser_classes = [MultiPartParser, FormParser, JSONParser]


class KelolaPesanViewSet(
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    mixins.UpdateModelMixin,
    mixins.DestroyModelMixin,
    viewsets.GenericViewSet,
):
    queryset = PesanMasuk.objects.all()
    serializer_class = KelolaPesanSerializer
    permission_classes = [IsStaffUser]

    @action(detail=True, methods=["post", "patch"], url_path="tandai-dibaca")
    def tandai_dibaca(self, request, pk=None):
        pesan = self.get_object()
        pesan.sudah_dibaca = True
        pesan.save(update_fields=["sudah_dibaca"])
        serializer = self.get_serializer(pesan)
        return Response(serializer.data)


class JadwalAdzanView(APIView):
    """
    Menyediakan jadwal shalat/adzan harian untuk Kec. Banyudono, Kab. Boyolali
    (metode Kemenag RI), dengan cache 6 jam dan fallback lokal.
    """

    permission_classes = [AllowAny]

    def get(self, request):
        today = timezone.localdate()
        cache_key = f"jadwal_adzan_boyolali_{today.isoformat()}"
        cached = cache.get(cache_key)
        if cached:
            return Response(cached)

        # Koordinat Masjid Al Mujahidin Ketaon, Banyudono, Boyolali
        lat = -7.5425
        lon = 110.6789
        fallback_timings = {
            "Imsak": "03:45",
            "Subuh": "03:55",
            "Terbit": "05:13",
            "Dzuhur": "11:30",
            "Ashar": "14:52",
            "Maghrib": "17:43",
            "Isya": "18:56",
        }
        sumber = "Jadwal Standar Kemenag RI Kab. Boyolali (Offline Fallback)"
        tanggal_hijriah = ""

        try:
            url = (
                f"https://api.aladhan.com/v1/timings/{today.strftime('%d-%m-%Y')}"
                f"?latitude={lat}&longitude={lon}&method=20"
            )
            resp = requests.get(url, timeout=5)
            if resp.status_code == 200:
                payload = resp.json().get("data", {})
                t = payload.get("timings", {})
                hijri = payload.get("date", {}).get("hijri", {})
                if t:
                    fallback_timings = {
                        "Imsak": t.get("Imsak", "03:45")[:5],
                        "Subuh": t.get("Fajr", "03:55")[:5],
                        "Terbit": t.get("Sunrise", "05:13")[:5],
                        "Dzuhur": t.get("Dhuhr", "11:30")[:5],
                        "Ashar": t.get("Asr", "14:52")[:5],
                        "Maghrib": t.get("Maghrib", "17:43")[:5],
                        "Isya": t.get("Isha", "18:56")[:5],
                    }
                    sumber = "Kemenag RI via Aladhan API"
                if hijri:
                    month_name = hijri.get("month", {}).get("en", "")
                    tanggal_hijriah = f"{hijri.get('day', '')} {month_name} {hijri.get('year', '')} H".strip()
        except Exception:
            pass

        data = {
            "lokasi": "Desa Ketaon, Kec. Banyudono, Kab. Boyolali",
            "zona_waktu": "WIB (Asia/Jakarta)",
            "tanggal": today.isoformat(),
            "tanggal_hijriah": tanggal_hijriah,
            "sumber": sumber,
            "jadwal": fallback_timings,
        }
        if sumber == "Kemenag RI via Aladhan API":
            cache.set(cache_key, data, 60 * 60 * 6)
        return Response(data)
