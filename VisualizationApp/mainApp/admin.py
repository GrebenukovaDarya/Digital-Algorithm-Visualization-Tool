from django.contrib import admin

from .models import Users, Algorithms, Sections, Progress
# Register your models here.

admin.site.register(Users)
admin.site.register(Algorithms)
admin.site.register(Sections)
admin.site.register(Progress)