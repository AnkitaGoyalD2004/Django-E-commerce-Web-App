from django.urls import include, path
from rest_framework.routers import DefaultRouter
from .views import ListingViewSet, WishlistListView
router = DefaultRouter()
router.register('', ListingViewSet, basename='listing')
urlpatterns = [
    path('wishlists/', WishlistListView.as_view(), name='wishlist-list'),
    path('', include(router.urls)),
]
