from django.contrib import admin                                                                               
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin                                               
from .models import User                                                                                       
                                                                                                               
                                                                                                               
@admin.register(User)                                                                                          
class UserAdmin(BaseUserAdmin):                                                                                
    fieldsets = BaseUserAdmin.fieldsets + (                                                                    
        ('Profile', {'fields': ('avatar', 'bio', 'phone', 'is_host')}),                                        
    )                                                                                                          
    list_display = ('username', 'email', 'is_host', 'is_staff')   