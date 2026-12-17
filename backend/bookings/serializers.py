from datetime import date

from django.contrib.auth import get_user_model
from django.db import transaction
from rest_framework import serializers

from listings.models import Listing
from .models import Booking

User = get_user_model()


class BookingUserSummarySerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["id", "username", "first_name", "last_name"]


class BookingListingSummarySerializer(serializers.ModelSerializer):
    cover_image = serializers.SerializerMethodField()

    class Meta:
        model = Listing
        fields = ["id", "title", "city", "country", "price_per_night", "cover_image"]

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


class BookingSerializer(serializers.ModelSerializer):
    listing_detail = BookingListingSummarySerializer(source="listing", read_only=True)
    guest_detail = BookingUserSummarySerializer(source="guest", read_only=True)

    class Meta:
        model = Booking
        fields = [
            "id",
            "listing",
            "listing_detail",
            "guest_detail",
            "check_in",
            "check_out",
            "guests_count",
            "total_price",
            "status",
            "created_at",
        ]
        read_only_fields = ["id", "total_price", "status", "created_at"]

    def validate(self, attrs):
        request = self.context["request"]
        listing = attrs["listing"]
        check_in = attrs["check_in"]
        check_out = attrs["check_out"]
        guests_count = attrs["guests_count"]

        if not listing.is_active:
            raise serializers.ValidationError("This listing is not currently active.")

        if listing.host == request.user:
            raise serializers.ValidationError("You cannot book your own listing.")

        if check_in < date.today():
            raise serializers.ValidationError(
                {"check_in": "Check-in date cannot be in the past."}
            )

        if check_out <= check_in:
            raise serializers.ValidationError(
                {"check_out": "Check-out date must be after check-in."}
            )

        if guests_count < 1 or guests_count > listing.max_guests:
            raise serializers.ValidationError(
                {"guests_count": f"Guests must be between 1 and {listing.max_guests}."}
            )

        overlap = Booking.objects.filter(
            listing=listing,
            status__in=["pending", "confirmed"],
            check_in__lt=check_out,
            check_out__gt=check_in,
        ).exists()
        if overlap:
            raise serializers.ValidationError("These dates are already booked.")

        return attrs

    def create(self, validated_data):
        request = self.context["request"]
        listing = validated_data["listing"]
        check_in = validated_data["check_in"]
        check_out = validated_data["check_out"]

        with transaction.atomic():
            locked_listing = Listing.objects.select_for_update().get(pk=listing.pk)
            overlap = Booking.objects.filter(
                listing=locked_listing,
                status__in=["pending", "confirmed"],
                check_in__lt=check_out,
                check_out__gt=check_in,
            ).exists()
            if overlap:
                raise serializers.ValidationError(
                    "These dates were just booked by someone else."
                )

            nights = (check_out - check_in).days
            total_price = nights * locked_listing.price_per_night

            return Booking.objects.create(
                listing=locked_listing,
                guest=request.user,
                check_in=check_in,
                check_out=check_out,
                guests_count=validated_data["guests_count"],
                total_price=total_price,
                status="pending",
            )


class BookingStatusSerializer(serializers.Serializer):
    status = serializers.ChoiceField(choices=["confirmed", "cancelled"])
