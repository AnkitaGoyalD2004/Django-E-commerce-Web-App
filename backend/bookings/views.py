from datetime import date

from django.shortcuts import get_object_or_404
from rest_framework import generics, permissions, status
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.response import Response
from rest_framework.views import APIView


from .models import Booking
from .serializers import BookingSerializer, BookingStatusSerializer


class BookingCreateView(generics.CreateAPIView):
    serializer_class = BookingSerializer
    permission_classes = [permissions.IsAuthenticated]


class MyTripsView(generics.ListAPIView):
    serializer_class = BookingSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return (
            Booking.objects.filter(guest=self.request.user)
            .select_related("listing", "guest")
            .prefetch_related("listing__images")
        )


class HostReservationsView(generics.ListAPIView):
    serializer_class = BookingSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return (
            Booking.objects.filter(listing__host=self.request.user)
            .select_related("listing", "guest")
            .prefetch_related("listing__images")
        )


class BookingStatusUpdateView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def patch(self, request, pk):
        booking = get_object_or_404(Booking, pk=pk)
        serializer = BookingStatusSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        new_status = serializer.validated_data["status"]

        is_host = booking.listing.host == request.user
        is_guest = booking.guest == request.user

        if new_status == "confirmed":
            if not is_host:
                raise PermissionDenied("Only the host can confirm a booking.")
            if booking.status == "cancelled":
                raise ValidationError("Cannot confirm a cancelled booking.")
        elif new_status == "cancelled":
            if not (is_host or is_guest):
                raise PermissionDenied(
                    "You do not have permission to cancel this booking."
                )

        booking.status = new_status
        booking.save(update_fields=["status"])

        return Response(
            BookingSerializer(booking, context={"request": request}).data,
            status=status.HTTP_200_OK,
        )


class BookedDatesView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request, listing_id):
        ranges = Booking.objects.filter(
            listing_id=listing_id,
            status__in=["pending", "confirmed"],
            check_out__gte=date.today(),
        ).values("check_in", "check_out")
        return Response(list(ranges))
