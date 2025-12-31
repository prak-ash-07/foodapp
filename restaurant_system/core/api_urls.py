from django.urls import path, include
from rest_framework.routers import DefaultRouter

from .api_views import MenuView,AvailableTableAPIView,GenerateBillAPIView,PayBillAPIView

from .api_views import (
    Table_get,
    OrderAPIView
)


from . import api_views


# Router for MenuViewSet (full CRUD)
router = DefaultRouter()


urlpatterns = [
    # Table APIs
    path('tables/', api_views.TableListCreateView.as_view(), name='table-list-create'),  # http://127.0.0.1:8000/api/tables/
    path('tables/available/', AvailableTableAPIView.as_view()),
    
    path('tables/<int:pk>/', api_views.TableDetailView.as_view(), name='table-detail'),  

    #Menu/  -> post/get
    path('menu/', MenuView.as_view(), name='menu-create'),                # http://127.0.0.1:8000/api/menu/
    path('menu/<int:pk>/', MenuView.as_view()),
    
    # Order APIs
    #path('orders/', api_views.OrderListView.as_view(), name='order-list'),
    path('orders/', OrderAPIView.as_view()), #now
    path('orders/create/', api_views.OrderCreateView.as_view(), name='order-create'),  # http://127.0.0.1:8000/api/orders/create/
    path('orders/<int:pk>/status/', api_views.OrderStatusUpdateView.as_view(), name='order-status-update'),
    path('orders/', OrderAPIView.as_view()),

    # Billing APIs
    path('bill/<int:table_id>/', api_views.GenerateBillView.as_view(), name='generate-bill'), # http://127.0.0.1:8000/api/bill/1/
    path('bill/pay/<int:bill_id>/', api_views.MarkBillPaidView.as_view(), name='mark-bill-paid'),
    
    path('bill/<int:table_id>/', GenerateBillAPIView.as_view()),
    path('bill/pay/<int:bill_id>/', PayBillAPIView.as_view()),

    
    

    # Include router URLs for MenuViewSet
    path('', include(router.urls)),
    
    
    
    path('tables/', Table_get.as_view()),  #now
    
    
    
     
    
    
]
