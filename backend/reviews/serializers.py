from django.contrib.auth import get_user_model
from rest_framework import serializers

from .models import Review

User = get_user_model()


class ReviewerSummarySerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["id", "username", "first_name", "last_name", "avatar"]


class ReviewSerializer(serializers.ModelSerializer):
    reviewer = ReviewerSummarySerializer(read_only=True)

    class Meta:
        model = Review
        fields = ["id", "listing", "reviewer", "rating", "comment", "created_at"]
        read_only_fields = ["id", "listing", "reviewer", "created_at"]

    def validate(self, attrs):
        request = self.context["request"]
        listing = self.context["listing"]

        if listing.host == request.user:
            raise serializers.ValidationError("Hosts cannot review their own listing.")

        if Review.objects.filter(listing=listing, reviewer=request.user).exists():
            raise serializers.ValidationError("You have already reviewed this listing.")

        return attrs
