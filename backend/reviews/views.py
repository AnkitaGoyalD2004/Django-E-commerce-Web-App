from django.shortcuts import get_object_or_404
from rest_framework import generics, permissions
from rest_framework.exceptions import PermissionDenied

from listings.models import Listing
from .models import Review
from .serializers import ReviewSerializer


class ListingReviewListCreateView(generics.ListCreateAPIView):
    serializer_class = ReviewSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]

    def get_listing(self):
        return get_object_or_404(Listing, pk=self.kwargs["listing_id"])

    def get_queryset(self):
        return Review.objects.filter(
            listing_id=self.kwargs["listing_id"]
        ).select_related("reviewer")

    def get_serializer_context(self):
        context = super().get_serializer_context()
        if "listing_id" in self.kwargs:
            context["listing"] = self.get_listing()
        return context

    def perform_create(self, serializer):
        serializer.save(listing=self.get_listing(), reviewer=self.request.user)


class ReviewDeleteView(generics.DestroyAPIView):
    queryset = Review.objects.all()
    permission_classes = [permissions.IsAuthenticated]

    def perform_destroy(self, instance):
        if instance.reviewer != self.request.user:
            raise PermissionDenied("You can only delete your own review.")
        instance.delete()
