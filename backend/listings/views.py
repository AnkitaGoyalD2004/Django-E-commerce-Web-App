from datetime import date 

from django.db.models import Avg, Count, Q
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import filters, generics, permissions, status, viewsets 
from rest_framework.decorators import action
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.parsers import FormParser, MultiPartParser 
from rest_framework.response import Response

from .filters import ListingFilter
from .models import Listing, ListingImage, Wishlist 
from .permissions import IsHostOrReadOnly
from .serializers import ( 
    ListingDetailSerializer,
    ListingImageSerializer,
    ListingListSerializer, 
    WishlistSerializer, 
)


class ListingViewSet(viewsets.ModelViewSet): 
    permission_classes = [IsHostOrReadOnly]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter] 
    filterset_class = ListingFilter 
    search_fields = ['title', 'description', 'city', 'country']
    ordering_fields = ['price_per_night', 'created_at'] 

    def get_serializer_class(self):
        if self.action == 'list': 
            return ListingListSerializer
        return ListingDetailSerializer

    def get_queryset(self):
        qs = (
            Listing.objects.select_related('host')
            .prefetch_related('images') 
            .annotate( 
                avg_rating=Avg('reviews__rating'), 
                total_reviews=Count('reviews', distinct=True),
            )
        )

        mine = self.request.query_params.get('mine') 
        if mine == 'true' and self.request.user.is_authenticated:
            qs = qs.filter(host=self.request.user)
        elif self.action == 'list':
            qs = qs.filter(is_active=True)
        elif self.request.user.is_authenticated:
            qs = qs.filter(Q(is_active=True) | Q(host=self.request.user))                                      
        else:                                                                                                  
            qs = qs.filter(is_active=True)                                                                     
                                                                                                               
        # Availability filtering by check_in & check_out query params (YYYY-MM-DD)                             
        check_in_str = self.request.query_params.get('check_in')                                               
        check_out_str = self.request.query_params.get('check_out')                                             
        if check_in_str and check_out_str:                                                                     
            try:                                                                                               
                check_in_date = date.fromisoformat(check_in_str)                                               
                check_out_date = date.fromisoformat(check_out_str)                                             
            except ValueError:                                                                                 
                raise ValidationError('check_in and check_out must be in YYYY-MM-DD format.')                  
                                                                                                               
            if check_out_date <= check_in_date:                                                                
                raise ValidationError('check_out must be after check_in.')                                     
                                                                                                               
            qs = qs.exclude(                                                                                   
                bookings__status__in=['pending', 'confirmed'],                                                 
                bookings__check_in__lt=check_out_date,                                                         
                bookings__check_out__gt=check_in_date,                                                         
            )                                                                                                  
                                                                                                               
        return qs                                                                                              
                                                                                                               
    def perform_create(self, serializer):                                                                      
        serializer.save(host=self.request.user)                                                                
        if not self.request.user.is_host:                                                                      
            self.request.user.is_host = True                                                                   
            self.request.user.save(update_fields=['is_host'])                                                  
                                                                                                               
    @action(                                                                                                   
        detail=True,                                                                                           
        methods=['post'],                                                                                      
        permission_classes=[permissions.IsAuthenticated],                                                      
        parser_classes=[MultiPartParser, FormParser],                                                          
        url_path='images',                                                                                     
    )                                                                                                          
    def upload_images(self, request, pk=None):                                                                 
        listing = self.get_object()                                                                            
        if listing.host != request.user:                                                                       
            raise PermissionDenied('Only the host can upload images for this listing.')                        
                                                                                                               
        files = request.FILES.getlist('images') or request.FILES.getlist('image')                              
        if not files:                                                                                          
            raise ValidationError('No images provided. Send files under the "images" field.')                  
                                                                                                               
        has_cover = listing.images.filter(is_cover=True).exists()                                              
        created_images = []                                                                                    
        for idx, file_obj in enumerate(files):                                                                 
            img = ListingImage.objects.create(                                                                 
                listing=listing,                                                                               
                image=file_obj,                                                                                
                is_cover=(not has_cover and idx == 0),                                                         
            )                                                                                                  
            created_images.append(img)                                                                         
                                                                                                               
        serializer = ListingImageSerializer(                                                                   
            created_images, many=True, context={'request': request}                                            
        )                                                                                                      
        return Response(serializer.data, status=status.HTTP_201_CREATED)                                       
                                                                                                               
    @action(                                                                                                   
        detail=True,                                                                                           
        methods=['delete'],                                                                                    
        permission_classes=[permissions.IsAuthenticated],                                                      
        url_path=r'images/(?P<image_id>[^/.]+)',                                                               
    )                                                                                                          
    def delete_image(self, request, pk=None, image_id=None):                                                   
        listing = self.get_object()                                                                            
        if listing.host != request.user:                                                                       
            raise PermissionDenied('Only the host can delete images for this listing.')                        
                                                                                                               
        deleted_count, _ = listing.images.filter(id=image_id).delete()                                         
        if deleted_count == 0:                                                                                 
            return Response({'detail': 'Image not found.'}, status=status.HTTP_404_NOT_FOUND)                  
        return Response(status=status.HTTP_204_NO_CONTENT)                                                     
                                                                                                               
    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAuthenticated])                   
    def wishlist(self, request, pk=None):                                                                      
        listing = self.get_object()                                                                            
        wishlist_item, created = Wishlist.objects.get_or_create(                                               
            user=request.user, listing=listing                                                                 
        )                                                                                                      
        if not created:                                                                                        
            wishlist_item.delete()                                                                             
            return Response({'wishlisted': False}, status=status.HTTP_200_OK)                                  
        return Response({'wishlisted': True}, status=status.HTTP_201_CREATED)                                  
                                                                                                               
                                                                                                               
class WishlistListView(generics.ListAPIView):                                                                  
    serializer_class = WishlistSerializer                                                                      
    permission_classes = [permissions.IsAuthenticated]                                                         
                                                                                                               
    def get_queryset(self):                                                                                    
        return (                                                                                               
            Wishlist.objects.filter(user=self.request.user)                                                    
            .select_related('listing', 'listing__host')                                                        
            .prefetch_related('listing__images')
        )