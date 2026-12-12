from rest_framework.permissions import BasePermission


class IsStaffUser(BasePermission):
    """Hanya mengizinkan pengguna terautentikasi dengan status staf (is_staff=True)."""

    message = "Akses ditolak. Hanya pengurus/staf yang dapat mengakses endpoint ini."

    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.is_staff
        )
