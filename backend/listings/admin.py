from django.contrib import admin                                                                               
from .models import Listing, ListingImage, Wishlist                                                            
                                                                                                               
                                                                                                               
class ListingImageInline(admin.TabularInline):                                                                 
    model = ListingImage                                                                                       
    extra = 1                                                                                                  

@admin.register(Listing)
class ListingAdmin(admin.ModelAdmin):
    list_display = ('title', 'host', 'city', 'property_type', 'price_per_night', 'is_active')
    list_filter = ('property_type', 'city', 'is_active')
    search_fields = ('title', 'city', 'country')
    inlines = [ListingImageInline]

admin.site.register(Wishlist)
