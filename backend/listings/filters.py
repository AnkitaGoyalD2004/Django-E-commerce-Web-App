import django_filters

from .models import Listing


class ListingFilter(django_filters.FilterSet):
    min_price = django_filters.NumberFilter(
        field_name="price_per_night", lookup_expr="gte"
    )
    max_price = django_filters.NumberFilter(
        field_name="price_per_night", lookup_expr="lte"
    )
    guests = django_filters.NumberFilter(field_name="max_guests", lookup_expr="gte")
    city = django_filters.CharFilter(field_name="city", lookup_expr="icontains")
    country = django_filters.CharFilter(field_name="country", lookup_expr="icontains")
    property_type = django_filters.CharFilter(
        field_name="property_type", lookup_expr="iexact"
    )

    class Meta:
        model = Listing
        fields = [
            "property_type",
            "city",
            "country",
            "guests",
            "min_price",
            "max_price",
        ]
