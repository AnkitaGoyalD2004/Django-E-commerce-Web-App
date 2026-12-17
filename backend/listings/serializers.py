from django.contrib.auth import get_user_model
from rest_framework import serializers

from .models import Listing, ListingImage, Wishlist

User = get_user_model()


class HostSummarySerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["id", "username", "first_name", "last_name", "avatar", "bio"]


class ListingImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ListingImage
        fields = ["id", "image", "is_cover", "uploaded_at"]
        read_only_fields = ["id", "uploaded_at"]


class ListingMixin(serializers.Serializer):
    average_rating = serializers.SerializerMethodField()
    reviews_count = serializers.SerializerMethodField()
    is_wishlisted = serializers.SerializerMethodField()

    def get_average_rating(self, obj):
        avg = getattr(obj, "avg_rating", None)
        if avg is not None:
            return round(float(avg), 2)
        return None

    def get_reviews_count(self, obj):
        return getattr(obj, "total_reviews", obj.reviews.count())

    def get_is_wishlisted(self, obj):
        request = self.context.get("request")
        if request and request.user.is_authenticated:
            return Wishlist.objects.filter(user=request.user, listing=obj).exists()
        return False


class ListingListSerializer(ListingMixin, serializers.ModelSerializer):
    cover_image = serializers.SerializerMethodField()

    class Meta:
        model = Listing
        fields = [
            "id",
            "title",
            "property_type",
            "city",
            "country",
            "price_per_night",
            "max_guests",
            "bedrooms",
            "beds",
            "bathrooms",
            "cover_image",
            "average_rating",
            "reviews_count",
            "is_wishlisted",
        ]

    def get_cover_image(self, obj):
        images = obj.images.all()
        cover = next((img for img in images if img.is_cover), None) or (
            images[0] if images else None
        )
        if not cover:
            return None
        request = self.context.get("request")
        return (
            request.build_absolute_uri(cover.image.url) if request else cover.image.url
        )


class ListingDetailSerializer(ListingMixin, serializers.ModelSerializer):
    host = HostSummarySerializer(read_only=True)
    images = ListingImageSerializer(many=True, read_only=True)

    class Meta:
        model = Listing
        fields = [
            "id",
            "host",
            "title",
            "description",
            "property_type",
            "country",
            "city",
            "address",
            "price_per_night",
            "max_guests",
            "bedrooms",
            "beds",
            "bathrooms",
            "amenities",
            "is_active",
            "images",
            "average_rating",
            "reviews_count",
            "is_wishlisted",
            "created_at",
        ]
        read_only_fields = ["id", "host", "created_at"]


class WishlistSerializer(serializers.ModelSerializer):
    listing = ListingListSerializer(read_only=True)

    class Meta:
        model = Wishlist
        fields = ["id", "listing", "created_at"]
