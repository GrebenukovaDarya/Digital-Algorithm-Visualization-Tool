from django.shortcuts import render, redirect
from django.contrib.auth.decorators import login_required


from .forms import RegistrationForm, LoginForm
from django.contrib.auth.hashers import check_password
from .models import Users, Progress, Sections, Algorithms

from django.contrib.auth import login, logout, authenticate
from django.contrib.auth.decorators import login_required
from django.contrib import messages

from .decorators import custom_login_required

# Create your views here.

# mainApp/views.py
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
from django.contrib.auth.decorators import login_required
from django.db.models import Sum, Count
import json
from .models import Users, Algorithms, Progress, Sections


# @login_required
@require_http_methods(["POST"])
@csrf_exempt
def update_progress(request):

    try:
        data = json.loads(request.body)
        # section_id = data.get('section_id')
        algorithm_id = data.get('algorithm_id')


        # if not algorithm_id or completed_tasks is None:
        #     return JsonResponse({'error'}, status=400)

        user_login = request.session.get('user_login')
        if not user_login:
            print("no user")
            return JsonResponse({'error': 'Пользователь не авторизован'}, status=200)

        print(user_login)
        print(algorithm_id)

        alg_id = Algorithms.objects.get(algorithm_id=algorithm_id)

        print(alg_id)

        try:
            user = Users.objects.get(login=user_login)
            print(user)
        except (Users.DoesNotExist, Algorithms.DoesNotExist) as e:
            print("no user")
            return JsonResponse({'error': str(e)}, status=404)

        # pr = Progress.objects.get(login=user_login, algorithm=alg_id)
        try:
            pr = Progress.objects.get(login=user_login, algorithm=alg_id)
            print("tasks num:", pr.num_of_tasks)
            pr.num_of_tasks += 1
            pr.save()
            # tasks_num = pr.num_of_tasks + 1
            # progress, created = Progress.objects.update_or_create(
            #     progress_id=pr,
            #     login=user,
            #     algorithm=alg_id,
            #     num_of_tasks=tasks_num
            # )
        except Progress.DoesNotExist:
            tasks_num = 1
            print("no progress")
            progress, created = Progress.objects.update_or_create(

                login=user,
                algorithm=alg_id,
                num_of_tasks=tasks_num
            )

        # print("CHECK")
        # if not pr:
        #     tasks_num = 1
        #     print("no progress")
        # else:
        #     print("tasks num:", pr.num_of_tasks)
        #     tasks_num = pr.num_of_tasks

        #
        # try:
        #     user = Users.objects.get(login=user_login)
        #     print(user)
        # except (Users.DoesNotExist, Algorithms.DoesNotExist) as e:
        #     print("no user")
        #     return JsonResponse({'error': str(e)}, status=404)


        progress, created = Progress.objects.update_or_create(

            login=user,
            algorithm=alg_id,
            num_of_tasks=tasks_num
        )

        print("CHECK")

        return JsonResponse({
            'success': True,
            'message': 'Прогресс успешно обновлен',
        }, status=200)

    except json.JSONDecodeError:
        return JsonResponse({'error': 'Неверный формат JSON'}, status=400)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


def graph(request):
    return render(request, "graph.html")

def sort(request):
    return render(request, "sort.html")

# @custom_login_required
# @login_required(login_url='login')
def profile(request):

    user_login = request.session.get('user_login')
    # sec_id = 1

    # pr1 = Progress.objects.filter(login=user_login, section_id = sec_id)

    # print("user_login", user_login)


    if not user_login:
        messages.error(request, 'Пожалуйста, войдите в систему для доступа к профилю.')
        return redirect('login')


    try:
        user = Users.objects.get(login=user_login)

        sections = Sections.objects.all().order_by('section_id')

        sections_data = []


        for section in sections:
            algorithms = Algorithms.objects.filter(section=section).order_by('algorithm_id')
            section_completed_tasks = 0
            algorithms_data = []

            for algorithm in algorithms:

                try:
                    progress = Progress.objects.get(login=user_login, algorithm=algorithm)
                    completed_tasks = progress.num_of_tasks
                    section_completed_tasks += completed_tasks
                except Progress.DoesNotExist:
                    progress = None
                    completed_tasks = 0
                algorithms_data.append({
                    'algorithm': algorithm,
                    'total_tasks': completed_tasks,
                })

            sections_data.append({
                'section': section,
                'algorithms': algorithms_data,
                'total_tasks': section_completed_tasks,
            })

        context = {
            'user': user,
            'sections_data': sections_data,
        }

        return render(request, 'profile.html', context)
    except Users.DoesNotExist:

        request.session.flush()
        messages.error(request, 'Пользователь не найден. Пожалуйста, войдите снова.')
        return redirect('login')


def register(request):
    if request.user.is_authenticated:
        return redirect('profile')

    if request.method == 'POST':
        form = RegistrationForm(request.POST)
        if form.is_valid():
            user = form.save()

            messages.success(request, 'Регистрация прошла успешно!')
            return redirect('login')
    else:
        form = RegistrationForm()
    return render(request, 'register.html', {'form': form})


def user_login(request):
    if request.user.is_authenticated:
        return redirect('profile')

    if request.method == 'POST':
        form = LoginForm(request.POST)
        if form.is_valid():
            login_input = form.cleaned_data['login']
            password = form.cleaned_data['password']

            try:
                user = Users.objects.get(login=login_input)

                if check_password(password, user.password):

                    request.session['user_login'] = user.login
                    request.session['username'] = user.username

                    request.session.save()

                    print(request.session['user_login'])

                    messages.success(request, f'Добро пожаловать, {user.username}!')

                    # next_url = request.GET.get('next')
                    # if next_url:
                    #     return redirect(next_url)
                    return redirect('profile')
                else:
                    messages.error(request, 'Неверный логин или пароль')
            except Users.DoesNotExist:
                messages.error(request, 'Неверный логин или пароль')
    else:
        form = LoginForm()
    return render(request, 'login.html', {'form': form})


def user_logout(request):
    logout(request)
    messages.info(request, 'Вы вышли из системы')
    return redirect('login')
