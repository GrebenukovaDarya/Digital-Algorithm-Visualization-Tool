# from django.contrib.auth.backends import BaseBackend
# from django.contrib.auth.hashers import check_password
# from .models import Users
#
#
# class UsersAuthBackend(BaseBackend):
#
#     def authenticate(self, request, login=None, password=None, **kwargs):
#         try:
#
#             user = Users.objects.get(login=login)
#
#
#             if user.check_password(password):
#                 return user
#             return None
#         except Users.DoesNotExist:
#             return None
#
#     def get_user(self, user_id):
#         try:
#             return Users.objects.get(pk=user_id)
#         except Users.DoesNotExist:
#             return None