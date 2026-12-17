from django.urls import path

from .views import ListingReviewListCreateView, ReviewDeleteView

urlpatterns = [
    path(
        "listing/<int:listing_id>/",
        ListingReviewListCreateView.as_view(),
        name="listing-reviews",
    ),
    path("<int:pk>/", ReviewDeleteView.as_view(), name="review-delete"),
]
