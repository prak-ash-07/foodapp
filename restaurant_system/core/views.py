from django.views.generic import TemplateView

class DashboardView(TemplateView):
    template_name = "dashboard.html"

class CreateOrderView(TemplateView):
    template_name = "create_order.html"

class BillingView(TemplateView):
    template_name = "billing.html"

class MenuManagementView(TemplateView):
    template_name = "menu_management.html"

class TableManagementView(TemplateView):
    template_name = "table_management.html"




