from django.contrib.auth import get_user_model                                                                 
from django.contrib.auth.password_validation import validate_password                                          
from rest_framework import serializers                                                                         
                                                                                                               
User = get_user_model()                                                                                        
                                                                                                               
                                                                                                               
class UserSerializer(serializers.ModelSerializer):                                                             
    class Meta:                                                                                                
        model = User                                                                                           
        fields = [                                                                                             
            'id',                                                                                              
            'username',                                                                                        
            'email',                                                                                           
            'first_name',                                                                                      
            'last_name',                                                                                       
            'avatar',                                                                                          
            'bio',                                                                                             
            'phone',                                                                                           
            'is_host',                                                                                         
        ]                                                                                                      
        read_only_fields = ['id', 'is_host']                                                                   
                                                                                                               
                                                                                                               
class RegisterSerializer(serializers.ModelSerializer):                                                         
    password = serializers.CharField(                                                                          
        write_only=True,                                                                                       
        required=True,                                                                                         
        validators=[validate_password],                                                                        
    )                                                                                                          
    email = serializers.EmailField(required=True)                                                              
                                                                                                               
    class Meta:                                                                                                
        model = User                                                                                           
        fields = ['username', 'email', 'password', 'first_name', 'last_name']                                  
                                                                                                               
    def validate_email(self, value):                                                                           
        if User.objects.filter(email__iexact=value).exists():                                                  
            raise serializers.ValidationError('A user with this email already exists.')                        
        return value.lower()                                                                                   
                                                                                                               
    def create(self, validated_data):                                                                          
        return User.objects.create_user(                                                                       
            username=validated_data['username'],                                                               
            email=validated_data['email'],                                                                     
            password=validated_data['password'],                                                               
            first_name=validated_data.get('first_name', ''),                                                   
            last_name=validated_data.get('last_name', ''),                                                     
        )                    