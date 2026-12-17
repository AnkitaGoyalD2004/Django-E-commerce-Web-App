from django.urls import path

from .views import (
    BookedDatesView,
    BookingCreateView,
    BookingStatusUpdateView,
    HostReservationsView,
    MyTripsView,
)

urlpatterns = [
    path("", BookingCreateView.as_view(), name="booking-create"),
    path("my-trips/", MyTripsView.as_view(), name="my-trips"),
    path(
        "host-reservations/", HostReservationsView.as_view(), name="host-reservations"
    ),
    path("<int:pk>/status/", BookingStatusUpdateView.as_view(), name="booking-status"),
    path(
        "listing/<int:listing_id>/dates/",
        BookedDatesView.as_view(),
        name="booked-dates",
    ),
]
