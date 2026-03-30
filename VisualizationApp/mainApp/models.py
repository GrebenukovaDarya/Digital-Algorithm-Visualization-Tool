from django.db import models
from django.contrib.auth.hashers import make_password, check_password

# Create your models here.
class Users(models.Model):
    login = models.CharField(primary_key=True, max_length=20)
    username = models.CharField(max_length=20)
    password = models.CharField(max_length=255)

    class Meta:
        managed = False
        db_table = 'users'

    def set_password(self, raw_password):
        self.password = make_password(raw_password)

    def check_password(self, raw_password):
        return check_password(raw_password, self.password)

class Sections(models.Model):
    section_id = models.BigAutoField(primary_key=True)
    section_name = models.CharField(max_length=20)

    class Meta:
        managed = False
        db_table = 'sections'

class Algorithms(models.Model):
    algorithm_id = models.BigAutoField(primary_key=True)
    algorithm_name = models.CharField(max_length=20)
    section = models.ForeignKey('Sections', models.DO_NOTHING)

    class Meta:
        managed = False
        db_table = 'algorithms'

class Progress(models.Model):
    progress_id = models.BigAutoField(primary_key=True)
    login = models.ForeignKey('Users', models.DO_NOTHING, db_column='login')
    algorithm = models.ForeignKey('Algorithms', models.DO_NOTHING)
    num_of_tasks = models.IntegerField()

    class Meta:
        managed = False
        db_table = 'progress'