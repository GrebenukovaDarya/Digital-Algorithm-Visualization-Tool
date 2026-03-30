from django.urls import path

from . import views

urlpatterns = [
    path('update_progress/', views.update_progress, name='update_progress'),


    path("graph", views.graph, name="graph"),
    path("sort", views.sort, name="sort"),
    path("profile", views.profile, name="profile"),
   # path("", views.index, name="index"),
    path('register/', views.register, name='register'),
    path('login/', views.user_login, name='login'),
    path('logout/', views.user_logout, name='logout'),
]