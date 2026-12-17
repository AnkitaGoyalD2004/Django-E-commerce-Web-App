from django.conf import settings
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models


class Review(models.Model): 
    listing = models.ForeignKey( 
        'listings.Listing',
        on_delete=models.CASCADE, 
        related_name='reviews',
    )                                                                                                          
    reviewer = models.ForeignKey(                                                                              
        settings.AUTH_USER_MODEL,                                                                              
        on_delete=models.CASCADE,                                                                              
        related_name='reviews',                                                                                
    )                                                                                                          
    rating = models.PositiveSmallIntegerField(                                                                 
        validators=[MinValueValidator(1), MaxValueValidator(5)]                                                
    )                                                                                                          
    comment = models.TextField()                                                                               
    created_at = models.DateTimeField(auto_now_add=True)                                                       
                                                                                                               
    class Meta:                                                                                                
        ordering = ['-created_at']                                                                             
        constraints = [                                                                                        
            models.UniqueConstraint(fields=['listing', 'reviewer'], name='unique_listing_reviewer')            
        ]                                                                                                      
                                                                                                               
    def __str__(self):                                                                                         
        return f'{self.rating}★ by {self.reviewer.username} on {self.listing.title}'                    