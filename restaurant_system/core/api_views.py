from decimal import Decimal
from rest_framework import generics, viewsets, status
from rest_framework.generics import CreateAPIView
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from .models import Table, Menu, Order, Bill,OrderItem
from .serializers import TableSerializer, MenuSerializer, OrderSerializer, BillSerializer
from .permissions import IsManager, IsWaiter, IsCashier
from django.shortcuts import get_object_or_404




from rest_framework.permissions import AllowAny
from django.db.models import Sum, F



# -------------------------
# Table APIs
# -------------------------
from rest_framework.permissions import AllowAny
class TableListCreateView(generics.ListCreateAPIView):
    queryset = Table.objects.all()
    serializer_class = TableSerializer
    permission_classes = [AllowAny] 
    #permission_classes = [IsAuthenticated, IsManager]

class TableDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Table.objects.all()
    serializer_class = TableSerializer
    permission_classes = [IsAuthenticated, IsManager]
    
    
class AvailableTableAPIView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        tables = Table.objects.filter(status='available')
        serializer = TableSerializer(tables, many=True)
        return Response(serializer.data)
    

# -------------------------
# Menu APIs
# -------------------------
class MenuView(APIView):

    def get(self, request):
        menus = Menu.objects.all()
        serializer = MenuSerializer(menus, many=True)
        return Response(serializer.data)
    
    def get(self, request):
        menus = Menu.objects.filter(available=True)
        serializer = MenuSerializer(menus, many=True)
        return Response(serializer.data)

    def post(self, request):
        serializer = MenuSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)  
    
    
    def patch(self, request, pk):
        menu = Menu.objects.get(pk=pk)
        serializer = MenuSerializer(menu, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=400)

    def delete(self, request, pk):
        menu = Menu.objects.get(pk=pk)
        menu.delete()
        return Response(status=204)

# -------------------------
# Order APIs
# -------------------------

class OrderAPIView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = OrderSerializer(data=request.data)

        if serializer.is_valid():
            order = serializer.save()

            # 🔥 update table status
            table = order.table
            table.status = 'occupied'
            table.save()

            return Response(
                {"message": "Order placed successfully"},
                status=201
            )

        return Response(serializer.errors, status=400)


class OrderCreateView(generics.CreateAPIView):
    serializer_class = OrderSerializer
    permission_classes = [AllowAny] 
    #permission_classes = [IsAuthenticated, IsWaiter]

class OrderListView(generics.ListAPIView):
    queryset = Order.objects.all()
    serializer_class = OrderSerializer
    permission_classes = [IsAuthenticated]

class OrderStatusUpdateView(generics.UpdateAPIView):
    queryset = Order.objects.all()
    serializer_class = OrderSerializer
    permission_classes = [IsAuthenticated, IsWaiter]
    
    
    
    
    
    
    
    
    
class Table_get(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        tables = Table.objects.all()
        serializer = TableSerializer(tables, many=True)
        return Response(serializer.data)



# -------------------------
# Billing APIs
# -------------------------
class GenerateBillView(APIView):
    permission_classes = [AllowAny] 
    #permission_classes = [IsAuthenticated, IsCashier]

    def post(self, request, table_id):
        orders = Order.objects.filter(table_id=table_id)
        if not orders.exists():
            return Response({"error": "No orders for this table"}, status=status.HTTP_400_BAD_REQUEST)

        total = 0
        for order in orders:
            for item in order.items.all():
                total += item.menu.price * item.quantity

        tax = total * Decimal('0.05')  # 5% tax
        bill = Bill.objects.create(
            table_id=table_id,
            total_amount=total + tax,
            tax=tax,
            status='pending'
        )

        return Response(BillSerializer(bill).data)

class MarkBillPaidView(APIView):
    permission_classes = [IsAuthenticated, IsCashier]

    def post(self, request, bill_id):
        try:
            bill = Bill.objects.get(id=bill_id)
        except Bill.DoesNotExist:
            return Response({"error": "Bill not found"}, status=status.HTTP_404_NOT_FOUND)

        bill.status = 'paid'
        bill.save()

        table = bill.table
        table.status = 'available'
        table.save()

        return Response({"message": "Payment successful"})


class GenerateBillAPIView(APIView):

    def post(self, request, table_id):
        table = get_object_or_404(Table, id=table_id)

        # 🚫 If bill already exists → return it
        bill, created = Bill.objects.get_or_create(
            table=table,
            defaults={
                'total_amount': self.calculate_total(table),
                'tax': self.calculate_tax(table),
                'status': 'pending'
            }
        )

        # ✅ Update table status ONLY ON FIRST BILL
        if created:
            table.status = 'bill_requested'
            table.save(update_fields=['status'])

        return Response({
            'id': bill.id,
            'table_number': table.table_number,
            'total_amount': bill.total_amount,
            'tax': bill.tax,
            'status': bill.status
        })

    def calculate_total(self, table):
        orders = Order.objects.filter(table=table)
        total = 0
        for order in orders:
            for item in order.items.all():
                total += item.menu.price * item.quantity
        return total

    def calculate_tax(self, table):
        return self.calculate_total(table) * 0.05  # 5% tax

        
        
class PayBillAPIView(APIView):

    def post(self, request, bill_id):
        bill = get_object_or_404(Bill, id=bill_id)

        if bill.status == 'paid':
            return Response({'message': 'Bill already paid'})

        bill.status = 'paid'
        bill.save(update_fields=['status'])

        table = bill.table
        table.status = 'available'
        table.save(update_fields=['status'])

        return Response({
            'message': 'Payment successful',
            'table_status': table.status
        })
