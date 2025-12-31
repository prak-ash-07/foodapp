from django.urls import path
from .views import (
    DashboardView,
    CreateOrderView,
    BillingView,
    MenuManagementView,
    TableManagementView
)

urlpatterns = [
    path('', DashboardView.as_view(), name='dashboard'),             # 1️⃣ Dashboard
    path('order/', CreateOrderView.as_view(), name='create-order'),  # 2️⃣ Waiter
    path('billing/', BillingView.as_view(), name='billing'),         # 3️⃣ Cashier
    path('menu/', MenuManagementView.as_view(), name='menu'),        # 4️⃣ Manager
    path('tables/', TableManagementView.as_view(), name='tables'),   # 5️⃣ Manager
]



